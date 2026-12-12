import AppSidebar from '@/app/research/_components/AppSidebar';
import {orderStore} from '@/lib/orders/store';
import {orderMarket,pilot} from './order';
import {headers} from 'next/headers';
import {pilotMarket,pilotCampaign,hostedMarket,campaignTabs} from './hosted';
import {ordersAdmin} from '@/lib/orders/runtime';
import {requireMember} from '@/lib/access';
import {database,hosted,pilotOrderId} from './local';
import {model,type Sheet} from './model';
import {AccessError} from '@/lib/access';
import {notFound,redirect} from 'next/navigation';
import {loginPath} from '@/lib/login-errors';
import Workbook from './Workbook';
import './workbook.css';
export const dynamic='force-dynamic';
export const metadata={title:'Campaign orders | Final Fore'};
export default async function Page({searchParams}:{searchParams:Promise<{market?:string|string[]}>}){
 const {market}=await searchParams;
 if(hosted((await headers()).get('host'))){
  const {supabase}=await requireMember().catch(error=>{if(error instanceof AccessError)redirect(loginPath(error));throw error});
  if(market!==undefined&&market!==pilotMarket)notFound();
  const {data}=await supabase.from('ff_records').select('payload').eq('id','campaign:'+pilotCampaign).single().throwOnError();
  const order=await orderStore(ordersAdmin()).readOrder(await pilotOrderId());
  if(!order||!data)notFound();
  const plan=data.payload;
  return <><AppSidebar current="campaign"/><Workbook initialMarket={pilotMarket} initial={[hostedMarket(plan,order)]}
   navigation={campaignTabs(plan)} campaign={pilotCampaign} name={plan.name} year={plan.year} client={plan.clientId} appReserve={plan.weatherReserve}/></>;
 }
 const db=await database().catch(error=>{if(error instanceof AccessError)redirect(loginPath(error));throw error});
 const {data,error}=await db.from('ff_local_market_sheets').select('*').order('position');
 if(error||!data?.length)throw Error('The local review workbook is unavailable.');
 const campaign=data[0].campaign_id;
 const {data:record}=await db.from('ff_records').select('payload').eq('id','campaign:'+campaign).single();
 if(!record)throw Error('Campaign is missing.');
 const {name,clientId,year,weatherReserve}=record.payload;
 const markets=await Promise.all((data as Sheet[]).filter(s=>s.campaign_id===campaign).map(async s=>{
  if(!pilot(s))return model(s);
  const order=await orderStore(db).readOrder(s.order_id);
  if(!order)throw Error('Austin order unavailable.');
  return orderMarket(s,order);
 }));
 if(market!==undefined&&!markets.some(m=>m.id===market))notFound();
 return <><AppSidebar current="campaign"/><Workbook initialMarket={typeof market==='string'?market:undefined} initial={markets} campaign={campaign} name={name} year={year} client={clientId} appReserve={weatherReserve}/></>;
}

import AppSidebar from '@/app/research/_components/AppSidebar';
import {orderStore} from '@/lib/orders/store';
import {orderMarket,pilot} from './order';
import {headers} from 'next/headers';
import {pilotMarket,pilotCampaign,hostedMarket,campaignTabs} from './hosted';
import {ordersAdmin} from '@/lib/orders/runtime';
import {requireMember} from '@/lib/access';
import {database,usesMarketOrderWorkbook,workbookHeatMapEnabled} from './local';
import {model,type Sheet} from './model';
import {AccessError} from '@/lib/access';
import {notFound,redirect} from 'next/navigation';
import {loginPath} from '@/lib/login-errors';
import Workbook from './Workbook';
import {heatMapDataset} from './view/dataset';
import './workbook.css';
export const dynamic='force-dynamic';
export const metadata={title:'Campaign orders | Final Fore'};
export default async function Page({searchParams}:{searchParams:Promise<{market?:string|string[];spreadsheet?:string}>}){
 const {market,spreadsheet}=await searchParams;
 if(usesMarketOrderWorkbook((await headers()).get('host'))){
  const {supabase}=await requireMember().catch(error=>{if(error instanceof AccessError)redirect(loginPath(error));throw error});
  const db=ordersAdmin();
  const [{data},{data:rows}]=await Promise.all([
   supabase.from('ff_records').select('payload').eq('id','campaign:'+pilotCampaign).single().throwOnError(),
   db.from('ff_order_drafts').select('id,clientId:client_id,year,workflow,marketIds:market_ids,originKey:origin_key,revision,document')
    .eq('client_id','epic3').eq('workflow','broadcast').eq('year',2027).like('origin_key','broadcast|epic3|2027|market|%').throwOnError()
  ]);
  if(!data||!rows)notFound();
  const plan=data.payload,tabs=campaignTabs(plan);
  if(market!==undefined&&!tabs.some(t=>t.id===market))notFound();
  const drafts=new Map(rows.map(row=>[row.marketIds[0],row]));
  const austin=drafts.get(pilotMarket);
  // Older Austin revisions store their references in the initial import event.
  const history=austin&&!austin.document.lines.some((l:{workbook?:{approved?:unknown}})=>l.workbook?.approved)?await db.from('ff_order_events').select('revision,type,detail')
   .eq('order_id',austin.id).eq('type','saved').order('revision').limit(4).throwOnError():null;
  const markets=tabs.map(tab=>{
   const order=drafts.get(tab.id);
   if(!order)throw Error('Missing saved order for '+tab.title);
   return hostedMarket(plan,{...order,history:tab.id===pilotMarket?history?.data??[]:[]});
  });
  const initialMarket=typeof market==='string'?market:pilotMarket;
  const initial=markets.find(m=>m.id===initialMarket);
  const draft=drafts.get(initialMarket);
  const heatMap=workbookHeatMapEnabled();
  const initialOrder=heatMap&&initial&&draft?heatMapDataset(draft.document,{
   market:initial.title,marketId:initial.id,orderId:draft.id,campaign:pilotCampaign,
   revision:draft.revision,year:plan.year,budget:initial.available,
  }):undefined;
  return <Workbook initialMarket={initialMarket} initial={markets} initialOrder={initialOrder}
   initialTab={spreadsheet==='negotiations'?'negotiations':undefined}
   live heatMap={heatMap} campaign={pilotCampaign} name={plan.name} year={plan.year} client={plan.clientId} appReserve={plan.weatherReserve}>
   <AppSidebar current="campaign" embedded/>
  </Workbook>;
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
 return <Workbook initialMarket={typeof market==='string'?market:undefined} initial={markets} campaign={campaign} name={name} year={year} client={clientId} appReserve={weatherReserve}>
  <AppSidebar current="campaign" embedded/>
 </Workbook>;
}

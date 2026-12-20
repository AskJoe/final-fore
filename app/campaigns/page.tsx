import {headers} from 'next/headers';
import {usesMarketOrderWorkbook} from '../campaign/workbook/local';
import {pilotCampaign} from '../campaign/workbook/hosted';
import {redirect} from 'next/navigation';
import {AccessError,requireMember} from '@/lib/access';
import {loginPath} from '@/lib/login-errors';
import {Service} from '@/lib/service';
import {SupabaseStore} from '@/lib/store';
import {CHANNELS,MARKETS} from '@/lib/domain/catalogs';
import AppSidebar from '@/app/research/_components/AppSidebar';
import Library,{type Campaign} from './Library';
import './library.css';

export const dynamic='force-dynamic';
export const metadata={title:'Campaigns | Final Fore'};

export default async function Page({searchParams}:{searchParams:Promise<{create?:string}>}){
 const {supabase}=await requireMember().catch(error=>{
  if(error instanceof AccessError)redirect(loginPath(error));
  throw error;
 });
 const store=new SupabaseStore(supabase);
 const [records,{data},params]=await Promise.all([store.list('campaign'),new Service(store).directory(),searchParams]);
 const clients=data.clients.map(c=>({id:c.id,name:c.name,brand:c.brand,active:c.active,
  markets:c.marketIds.map((id:string)=>MARKETS[id]?.name||id)}));
 const marketWorkbook=usesMarketOrderWorkbook((await headers()).get("host"));
 const campaigns:Campaign[]=records.map(({payload:p,updated_at})=>{
  const client=clients.find(c=>c.id===(p.clientId==='weed-man'?'epic3':p.clientId));
  const legacy=p.workflow!=='broadcast';
  return {workbook:marketWorkbook&&p.id===pilotCampaign,clientId:client?.id||p.clientId,id:p.id,name:p.name,year:p.year,client:client?.name||p.clientName||p.clientId,
   brand:client?.brand||p.brand||'',start:p.start,end:p.end,budget:p.budget??null,updated:updated_at,
   count:p.markets.length,legacy,archive:legacy?p.markets.map((m:{marketId:string;name?:string;override?:number;channels?:Record<string,number|null>;start?:string;end?:string;region:string})=>({
    channels:Object.entries(m.channels||{}).flatMap(([id,value])=>value===null?[]:[{name:CHANNELS[id]?.name||id,value}]),
    name:MARKETS[m.marketId]?.name||m.name||m.marketId,budget:m.override??null,
    start:m.start||p.regions?.[m.region]?.start||p.start,end:m.end||p.regions?.[m.region]?.end||p.end
   })):[]};
 }).sort((a,b)=>b.updated.localeCompare(a.updated));
 return <><AppSidebar current="campaign"/><Library campaigns={campaigns} clients={clients.filter(c=>c.active)} create={params.create==='1'}/></>;
}

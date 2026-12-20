import {AccessError,requireMember} from '@/lib/access';
import {loadWorkbookPage} from '@/lib/broadcast/store';
import {marketOrderKey} from '@/lib/orders/market-order';
import {ordersAdmin} from '@/lib/orders/runtime';
import {broadcastOrderResearch,loadOrderArchive,marketBroadcastHistory} from '@/lib/orders/sources';
import {Service} from '@/lib/service';
import {SupabaseStore} from '@/lib/store';
import {campaignTabs,hostedMarket,pilotCampaign} from '../hosted';
import {usesMarketOrderWorkbook,workbookHeatMapEnabled} from '../local';
import {heatMapDataset} from './dataset';

export const dynamic='force-dynamic';

const headers={
 'Cache-Control':'private, no-store',
 'X-Content-Type-Options':'nosniff',
};
export async function GET(request:Request){
 if(!workbookHeatMapEnabled()||!usesMarketOrderWorkbook(request.headers.get('host')))return new Response('Not found',{status:404,headers});
 const params=new URL(request.url).searchParams;
 const marketId=params.get('market'),campaign=params.get('campaign');
 if(!marketId||campaign!==pilotCampaign)return new Response('Market not found',{status:404,headers});
 try{
  const {supabase}=await requireMember();
  const {data:record}=await supabase.from('ff_records').select('payload').eq('id','campaign:'+campaign).maybeSingle().throwOnError();
  if(!record)return new Response('Campaign not found',{status:404,headers});
  const plan=record.payload;
  const target=campaignTabs(plan).find(tab=>tab.id===marketId);
  if(!target)return new Response('Market not found',{status:404,headers});

  const db=ordersAdmin();
  const [{data:order},{data:directory}]=await Promise.all([
   db.from('ff_order_drafts').select('id,clientId:client_id,year,workflow,marketIds:market_ids,originKey:origin_key,revision,document')
    .eq('client_id',plan.clientId).eq('year',plan.year).eq('workflow','broadcast')
    .eq('origin_key',marketOrderKey(plan.clientId,plan.year,marketId)).maybeSingle().throwOnError(),
   new Service(new SupabaseStore(supabase)).directory(),
  ]);
  if(!order)return new Response('Saved market order not found',{status:404,headers});
  const market=hostedMarket(plan,order);
  const archive=await loadOrderArchive().catch(()=>null);
  const mediums=[['TV','tv'],['Radio','radio']] as const;
  const research=await Promise.allSettled(mediums.map(([,sheet])=>broadcastOrderResearch(directory,{
   workflow:'broadcast',sheet,marketId,clientId:plan.clientId,year:plan.year,page:1,q:'',
  },(name,query)=>loadWorkbookPage(name,query,supabase),sheet==='radio'?archive?.radioQuoteDetails:undefined,true)));
  const [tv,radio]=research;
  const previousYear=plan.year-1;
  const priorRates=archive?.year===previousYear?Object.fromEntries(mediums.map(([media])=>[
   media,marketBroadcastHistory(archive,directory,{clientId:plan.clientId,marketId,media,year:previousYear})
    .vendors.flatMap(vendor=>vendor.lines.filter(line=>!line.trade)),
  ])):{};
  const dataset=heatMapDataset(order.document,{market:market.title,marketId,orderId:order.id,campaign,
   year:plan.year,revision:order.revision,budget:market.available,priorRates,
   sheets:{TV:tv.status==='fulfilled'?tv.value:null,Radio:radio.status==='fulfilled'?radio.value:null},
   unavailable:mediums.filter((_,index)=>research[index].status==='rejected').map(([medium])=>medium)});
  return Response.json(dataset,{headers});
 }catch(error){
  if(error instanceof AccessError)return new Response('Sign in to view this campaign order.',{status:error.status,headers});
  console.error('Unable to load the campaign heat map',error);
  return new Response('Unable to load the market heat map and order preview. Try reloading this page.',{status:500,headers});
 }
}

import {AccessError,readForMember} from '@/lib/access';
import {loadWorkbookPage,marketQuoteLoader} from '@/lib/broadcast/store';
import {marketOrderKey} from '@/lib/orders/market-order';
import {ordersAdmin} from '@/lib/orders/runtime';
import {broadcastOrderResearch,loadOrderArchive,marketBroadcastHistory} from '@/lib/orders/sources';
import {Service} from '@/lib/service';
import {SupabaseStore} from '@/lib/store';
import {createClient} from '@/utils/supabase/server';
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
 const part=params.get('part')??'offers';
 const expectedRevision=Number(params.get('revision'));
 const expectedOrder=params.get('order');
 const recordId=params.get('record');
 const record=recordId?.match(/^(TV|Radio):([^\r\n]{1,500})$/);
 if(!['order','offers','research'].includes(part)||!Number.isSafeInteger(expectedRevision)||expectedRevision<1||
    (recordId!==null&&(part!=='research'||!record)))
  return new Response('Invalid market view request.',{status:400,headers});
 try{
  const supabase=await createClient();
  const {data:campaignRecord}=await readForMember(supabase,async()=>await supabase.from('ff_records').select('payload')
   .eq('id','campaign:'+campaign).maybeSingle().throwOnError());
  if(!campaignRecord)return new Response('Campaign not found',{status:404,headers});
  const plan=campaignRecord.payload;
  const target=campaignTabs(plan).find(tab=>tab.id===marketId);
  if(!target)return new Response('Market not found',{status:404,headers});

  const db=ordersAdmin();
  const orderRead=db.from('ff_order_drafts')
    .select('id,clientId:client_id,year,workflow,marketIds:market_ids,originKey:origin_key,revision,document')
    .eq('client_id',plan.clientId).eq('year',plan.year).eq('workflow','broadcast')
    .eq('origin_key',marketOrderKey(plan.clientId,plan.year,marketId)).maybeSingle().throwOnError();
  const mediums=[['TV','tv'],['Radio','radio']] as const;
  const load=part==='offers'||record?marketQuoteLoader(supabase,request.signal,record?.[2]):
   (name:Parameters<typeof loadWorkbookPage>[0],query:Parameters<typeof loadWorkbookPage>[1])=>loadWorkbookPage(name,query,supabase);
  const context=part==='order'?null:Promise.all([
   new Service(new SupabaseStore(supabase)).directory(),loadOrderArchive().catch(()=>null),
  ]).then(async([{data:directory},archive])=>{
   const research=await Promise.allSettled(mediums.map(([medium,sheet])=>record&&record[1]!==medium?null:broadcastOrderResearch(directory,{
    workflow:'broadcast',sheet,marketId,clientId:plan.clientId,year:plan.year,page:1,q:'',
   },load,sheet==='radio'?archive?.radioQuoteDetails:undefined,true,false)));
   return {directory,archive,research};
  });
  // The order is checked before returning any research. It can read in
  // parallel with the member-scoped catalogue.
  context?.catch(()=>{});
  const {data:order}=await orderRead;
  if(!order)return new Response('Saved market order not found',{status:404,headers});
  if(order.revision!==expectedRevision||(expectedOrder!==null&&order.id!==expectedOrder))
   return new Response('The saved order has changed. Reload the workbook.',{status:409,headers});
  const market=hostedMarket(plan,order);
  const base={market:market.title,marketId,orderId:order.id,campaign,year:plan.year,
   revision:order.revision,budget:market.available};
  if(!context)return Response.json(heatMapDataset(order.document,base),{headers});
  const {directory,archive,research}=await context;
  const [tv,radio]=research;
  const unavailable=mediums.filter((_,index)=>research[index].status==='rejected').map(([medium])=>medium);
  if(unavailable.length)console.error('Market workbook research unavailable',{marketId,part,unavailable});
  if(part==='offers'&&unavailable.length===mediums.length)
   return new Response('Unable to load the heat map.',{status:503,headers});
  const previousYear=plan.year-1;
  const priorRates=part==='offers'&&archive?.year===previousYear?Object.fromEntries(mediums.map(([media])=>[
   media,marketBroadcastHistory(archive,directory,{clientId:plan.clientId,marketId,media,year:previousYear})
    .vendors.flatMap(vendor=>vendor.lines.filter(line=>!line.trade)),
  ])):{};
  const dataset=heatMapDataset(order.document,{...base,priorRates,includeResearch:part==='research',
   sheets:{TV:tv.status==='fulfilled'?tv.value:null,Radio:radio.status==='fulfilled'?radio.value:null},
   unavailable});
  if(record){
   if(unavailable.length)return new Response('Unable to load the source row.',{status:503,headers});
   const records=dataset.research.records.filter(row=>row.id===recordId);
   if(!records.length)return new Response('Source row not found.',{status:404,headers});
   return Response.json({...dataset.research,records,revision:order.revision},{headers});
  }
  if(part==='research')return Response.json({...dataset.research,revision:order.revision},{headers});
  return Response.json(dataset,{headers});
 }catch(error){
  if(error instanceof AccessError)return new Response('Sign in to view this campaign order.',{status:error.status,headers});
  console.error('Unable to load the campaign heat map',error);
  return new Response('Unable to load the market heat map and order preview. Try reloading this page.',{status:500,headers});
 }
}

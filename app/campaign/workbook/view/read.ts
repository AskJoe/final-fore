import {AccessError,readForMember} from '@/lib/access';
import {loadWorkbookPage,marketQuoteLoader} from '@/lib/broadcast/store';
import {Conflict} from '@/lib/domain/types';
import {marketOrderKey} from '@/lib/orders/market-order';
import {ordersAdmin} from '@/lib/orders/runtime';
import {broadcastOrderResearch} from '@/lib/orders/sources';
import {readBroadcastSlotIdentities} from '@/lib/orders/broadcast-slot-store';
import {readDraft} from '@/lib/order-assistant/working-order-store';
import type {WorkingOrder} from '@/lib/order-assistant/working-order';
import {verifiedInputs} from '@/lib/orders/verified-inputs';
import {indexRadioBooks,matchedRadioWindow} from '@/lib/orders/broadcast-radio-evidence';
import {stationBooks} from '@/lib/orders/station-books';
import {Service} from '@/lib/service';
import {StorageError,SupabaseStore} from '@/lib/store';
import {createClient} from '@/utils/supabase/server';
import {campaignTabs,hostedMarket,pilotCampaign} from '../hosted';
import {regionsOffers,type RegionsMarket,type RegionsOffers} from '../regions-data';
import {heatMapDataset} from './dataset';
import {readQuoteRepContacts} from './rep-contacts';

const headers={
 'Cache-Control':'private, no-store',
 'X-Content-Type-Options':'nosniff',
};
export async function readMarketRankedSlots(campaign:string,market:RegionsMarket,
 {includeProposal=false,includeRepContacts=false}: {includeProposal?:boolean;includeRepContacts?:boolean}={}) {
 if(!market.orderId||!market.currentRevision)return undefined;
 const query=new URLSearchParams({campaign,market:market.id,order:market.orderId,revision:String(market.currentRevision),part:'regions'});
 if(includeProposal&&market.proposalRevision)query.set('proposalRevision',String(market.proposalRevision));
 if(includeRepContacts)query.set('repContacts','1');
 const response=await readWorkbookView(query,AbortSignal.timeout(20000));
 if(response.status===409)throw new Conflict(market.title+' changed. Reopen the spreadsheet and try again.');
 if(!response.ok)throw new StorageError('Unable to load prices and ranked slots for '+market.title+'.');
 return await response.json() as RegionsOffers;
}

export async function readWorkbookView(params:URLSearchParams,signal:AbortSignal){
 const part=params.get('part')??'offers';
 const marketId=params.get('market'),campaign=params.get('campaign');
 if(!marketId||campaign!==pilotCampaign)return new Response('Market not found',{status:404,headers});
 const offers=part==='offers'||part==='regions';
 const expectedRevision=Number(params.get('revision'));
 const expectedOrder=params.get('order');
 const recordId=params.get('record');
 const record=recordId?.match(/^(TV|Radio):([^\r\n]{1,500})$/);
 if(!['order','offers','research','regions'].includes(part)||!Number.isSafeInteger(expectedRevision)||expectedRevision<1||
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
  const load=offers||record?marketQuoteLoader(supabase,signal,record?.[2]):
   (name:Parameters<typeof loadWorkbookPage>[0],query:Parameters<typeof loadWorkbookPage>[1])=>loadWorkbookPage(name,query,supabase);
  const historyScope={clientId:plan.clientId,marketId,year:plan.year-1};
  const context=part==='order'?null:Promise.all([
   new Service(new SupabaseStore(supabase)).directory(),offers?
    verifiedInputs(db,historyScope,'past-broadcast'):null,
   offers?verifiedInputs(db,historyScope,'past-broadcast-placement'):null,
  ]).then(async([{data:directory},history,priorPlacements])=>{
   const research=await Promise.allSettled(mediums.map(([medium,sheet])=>record&&record[1]!==medium?null:broadcastOrderResearch(directory,{
    workflow:'broadcast',sheet,marketId,clientId:plan.clientId,year:plan.year,page:1,q:'',
   },load,undefined,true,false)));
   return {history,research,priorPlacements,directory};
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
  const {history,research,priorPlacements,directory}=await context;
  const identities=offers?await readBroadcastSlotIdentities(db,historyScope,history?.records,priorPlacements?.records):null;
  const [tv,radio]=research;
  const unavailable=mediums.filter((_,index)=>research[index].status==='rejected').map(([medium])=>medium);
  if(unavailable.length)console.error('Market workbook research unavailable',{marketId,part,unavailable});
  if(offers&&unavailable.length===mediums.length)
   return new Response('Unable to load the heat map.',{status:503,headers});
  const priorRates=Object.fromEntries(mediums.map(([media])=>[
   media,(history?.records??[]).filter(record=>record.payload.media===media).map(record=>({...record.payload,source:record.source_ref})),
  ]));
  const dataset=heatMapDataset(order.document,{...base,priorRates,priorPlacements:priorPlacements?.records.map(row=>row.payload),includeResearch:part==='research',
   sheets:{TV:tv.status==='fulfilled'?tv.value:null,Radio:radio.status==='fulfilled'?radio.value:null},identities,
   unavailable});
  if(record){
   if(unavailable.length)return new Response('Unable to load the source row.',{status:503,headers});
   const records=dataset.research.records.filter(row=>row.id===recordId);
   if(!records.length)return new Response('Source row not found.',{status:404,headers});
   return Response.json({...dataset.research,records,revision:order.revision},{headers});
  }
  if(part==='research')return Response.json({...dataset.research,revision:order.revision},{headers});
  if(part==='regions'){
   const proposalRevision=params.get('proposalRevision');
   let proposed;
   if(identities&&proposalRevision){
    const {data:draft}=await db.from('ff_frankie_working_orders').select('revision,sourceRevision:source_revision,document')
     .eq('campaign_record_id','campaign:'+campaign).eq('order_id',order.id).maybeSingle().throwOnError();
    if(!draft||String(draft.revision)!==proposalRevision)
     return new Response('The saved proposal has changed. Reopen the spreadsheet.',{status:409,headers});
    const {document}=readDraft(draft as WorkingOrder);
    if(document.lines.some(line=>line.marketId!==marketId))return new Response('Proposal not found',{status:404,headers});
    proposed=heatMapDataset(document,{...base,identities,identityOrder:{campaignId:campaign,orderId:order.id,revision:draft.revision}});
   }
   const books=plan.clientId==='epic3'&&plan.year===2027?indexRadioBooks(await stationBooks(db,marketId,null)):null;
   const cards=books?.size?dataset.cards.map(card=>{
    if(card.medium!=='Radio'||card.id.startsWith('saved:'))return card;
    const match=matchedRadioWindow(books,plan.year,card);
    if(!match?.imps)return card;
    return {...card,audience:match.imps,cpm:card.rate===null?null:card.rate*1000/match.imps,basis:match.basis,book:match.basis};
   }):dataset.cards;
   const ranked=regionsOffers({...dataset,cards},proposed);
   const repContacts=target.region==='Mid'&&params.get('repContacts')==='1';
   const results=repContacts?await readQuoteRepContacts(db,plan.clientId,ranked,{
    TV:tv.status==='fulfilled'?tv.value?.rows:undefined,Radio:radio.status==='fulfilled'?radio.value?.rows:undefined,
   },directory,signal):ranked;
   return Response.json(results,{headers});
  }
  return Response.json(dataset,{headers});
 }catch(error){
  if(error instanceof AccessError)return new Response('Sign in to view this campaign order.',{status:error.status,headers});
  console.error('Unable to load the campaign heat map',error);
  return new Response('Unable to load the market heat map and order preview. Try reloading this page.',{status:500,headers});
 }
}

import {MarketOrderAssistant,requireUuid} from './service';
import type {DraftNegotiations,WorkingOrder} from './working-order';
import type {SavedRationale} from './order-rationale';
import {check,Conflict,object} from '../domain/types';
import {isMarketOrder,marketOrderKey} from '../orders/market-order';
import type {OrderRuntime} from '../orders/runtime';
import {cleanOrderDocument,type OrderDocument} from '../orders/store';
import {campaignKey} from '../service';
import {StorageError} from '../store';

export type WorkingOrderReference = {campaign:string;market:string;order?:string};
export type DraftVersion = Pick<WorkingOrder,'revision'|'sourceRevision'>;
const table='ff_frankie_working_orders';
const columns='revision,sourceRevision:source_revision,document';

export async function workingOrder(runtime:OrderRuntime,ref:WorkingOrderReference) {
  check(ref && typeof ref.campaign==='string' && typeof ref.market==='string','Choose a market order.');
  requireUuid(ref.campaign);
  const assistant=new MarketOrderAssistant(runtime);
  const key=campaignKey(ref.campaign);
  const campaign=await runtime.directoryStore.get(key);
  const plan=campaign?.payload;
  check(plan?.workflow==='broadcast'&&plan.markets?.some((row:{marketId:string})=>row.marketId===ref.market),
    'Choose a market assigned to this campaign.');
  const client=plan.clientId==='weed-man'?'epic3':plan.clientId;
  let orderId=ref.order;
  if(!orderId){
    const {data,error}=await runtime.admin.from('ff_order_drafts').select('id')
      .eq('client_id',client).eq('year',plan.year).eq('workflow','broadcast')
      .eq('origin_key',marketOrderKey(client,plan.year,ref.market)).maybeSingle();
    if(error)throw new StorageError('Unable to read the market order.');
    check(data?.id,'This market has no saved order.');
    orderId=String(data.id);
  }
  const current=await assistant.order(orderId);
  check(client===current.clientId&&plan.year===current.year&&isMarketOrder(current)&&current.marketIds[0]===ref.market,
    'This order is outside the selected campaign market.');
  const existing=await runtime.admin.from(table).select(columns).eq('campaign_record_id',key).eq('order_id',current.id).maybeSingle();
  if(existing.error)throw new StorageError('Unable to open Frankie’s proposed order.');
  const draft=existing.data ? readDraft(existing.data as WorkingOrder) : null;
  const fallback:WorkingOrder={revision:0,sourceRevision:current.revision,document:current.document};
  return {runtime,assistant,current,key,draft:draft??fallback};
}

export function readDraft(row: WorkingOrder) {
  const {proposalNegotiations,proposalRationale,...document}=row.document as OrderDocument &
    {proposalNegotiations?:DraftNegotiations;proposalRationale?:SavedRationale};
  return {...row,document,negotiations:proposalNegotiations??{},rationale:proposalRationale};
}

export async function persistWorkingOrder(context: Awaited<ReturnType<typeof workingOrder>>, version: DraftVersion, rawDocument: unknown, negotiations: unknown, rationale?:SavedRationale) {
  const {runtime,current,key,draft}=context;
  check(version && Number.isSafeInteger(version.sourceRevision) && version.sourceRevision>0 &&
    version.sourceRevision<=current.revision,'Choose a valid source order revision.');
  if(draft.revision!==version.revision || draft.revision>0 && draft.sourceRevision!==version.sourceRevision)
    throw new Conflict('The proposal changed in another window. Reopen it before saving.');
  const document=cleanOrderDocument(rawDocument,current);
  check(object(negotiations),'Check the proposed negotiation settings.');
  const proposalNegotiations:DraftNegotiations=Object.fromEntries(document.lines.flatMap(line=>{
    if(line.media==='Digital'||!Object.hasOwn(negotiations,line.id))return [];
    const terms=negotiations[line.id];
    check(object(terms)&&typeof terms.active==='boolean'&&(terms.target===null||
      typeof terms.target==='number'&&Number.isSafeInteger(terms.target)&&terms.target>0&&terms.target<=100_000_000),
      'Check the proposed negotiation rate.');
    return [[line.id,{active:terms.active,target:terms.active?terms.target:null}]];
  }));
  const data={
    document:{...document,proposalNegotiations,
      ...((rationale??draft.rationale)&&{proposalRationale:rationale??draft.rationale})},
    revision:draft.revision+1,
    updated_by:runtime.user.id,
    updated_at:new Date().toISOString(),
  };
  const query=runtime.admin.from(table);
  const {data:saved,error}=await (draft.revision
    ? query.update(data).eq('campaign_record_id',key).eq('order_id',current.id).eq('revision',draft.revision)
    : query.insert({...data,campaign_record_id:key,order_id:current.id,source_revision:version.sourceRevision})).select(columns).maybeSingle();
  if(error?.code==='23505' || !error&&!saved)throw new Conflict('The proposal changed in another window. Reopen it before saving.');
  if(error)throw new StorageError('Unable to save Frankie’s proposed order.');
  return readDraft(saved as WorkingOrder);
}

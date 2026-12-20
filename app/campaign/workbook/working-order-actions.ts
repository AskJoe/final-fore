'use server';

import { MarketOrderAssistant, requireUuid } from '@/lib/order-assistant/service';
import { mergeFrankiePlacements, type WorkingOrder } from '@/lib/order-assistant/working-order';
import { check, Conflict, InputError, object } from '@/lib/domain/types';
import { isMarketOrder } from '@/lib/orders/market-order';
import { orderRuntime } from '@/lib/orders/runtime';
import { cleanOrderDocument, type OrderDocument } from '@/lib/orders/store';
import { campaignKey } from '@/lib/service';
import { StorageError } from '@/lib/store';

type Reference = { campaign: string; market: string; order: string };
type DraftVersion = Pick<WorkingOrder,'revision'|'sourceRevision'>;
const table='ff_frankie_working_orders';
const columns='revision,sourceRevision:source_revision,document';

async function workingOrder(ref: Reference) {
  check(ref && typeof ref.campaign==='string' && typeof ref.market==='string','Choose a market order.');
  requireUuid(ref.campaign);
  const runtime=await orderRuntime();
  const assistant=new MarketOrderAssistant(runtime);
  const key=campaignKey(ref.campaign);
  const [campaign,current]=await Promise.all([runtime.directoryStore.get(key),assistant.order(ref.order)]);
  const plan=campaign?.payload;
  check(plan?.workflow==='broadcast' && (plan.clientId==='weed-man'?'epic3':plan.clientId)===current.clientId &&
    plan.year===current.year && plan.markets?.some((row:{marketId:string})=>row.marketId===ref.market) &&
    isMarketOrder(current) && current.marketIds[0]===ref.market,'This order is outside the selected campaign market.');
  const existing=await runtime.admin.from(table).select(columns).eq('campaign_record_id',key).eq('order_id',current.id).maybeSingle();
  if(existing.error)throw new StorageError('Unable to open Frankie’s proposed order.');
  const draft=existing.data as WorkingOrder|null;
  const fallback={revision:0,sourceRevision:current.revision,document:current.document};
  return {runtime,assistant,current,key,draft:draft??fallback};
}

async function persist(context: Awaited<ReturnType<typeof workingOrder>>, version: DraftVersion, document: unknown) {
  const {runtime,current,key,draft}=context;
  check(version && Number.isSafeInteger(version.sourceRevision) && version.sourceRevision>0 &&
    version.sourceRevision<=current.revision,'Choose a valid source order revision.');
  if(draft.revision!==version.revision || draft.revision>0 && draft.sourceRevision!==version.sourceRevision)
    throw new Conflict('The proposal changed in another window. Reopen it before saving.');
  const data={
    document:cleanOrderDocument(document,current),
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
  return saved as WorkingOrder;
}

async function respond<T>(action:()=>Promise<T>) {
  try { return {value:await action()}; }
  catch(error) {
    if(error instanceof Conflict || error instanceof InputError || error instanceof StorageError)
      return {error:error.message};
    return {error:'Unable to complete this proposed order action. Check your access and reload.'};
  }
}

export async function openWorkingOrder(ref: Reference) {
  return respond(async()=>{
    const {runtime,current,draft}=await workingOrder(ref);
    const {data,error}=await runtime.admin.from('ff_order_assistant_proposals').select('id,created_at,changes:proposal->changes')
      .eq('order_id',current.id).eq('user_id',runtime.user.id).eq('proposal->>status','pending')
      .order('created_at',{ascending:false}).limit(20);
    if(error)throw new StorageError('Unable to load Frankie’s reviewed proposals.');
    return {draft,proposals:(data??[]).map(row=>({id:String(row.id),createdAt:String(row.created_at),sheet:object(row.changes)&&'sheet' in row.changes?String(row.changes.sheet??''):''}))};
  });
}

export async function saveWorkingOrder(ref: Reference, version: DraftVersion, document: OrderDocument) {
  return respond(async()=>persist(await workingOrder(ref),version,document));
}

export async function importFrankiePlacements(ref: Reference, version: DraftVersion, proposalId: string) {
  return respond(async()=>{
    const context=await workingOrder(ref);
    check(context.draft.revision>0,'Save the working copy before adding Frankie’s placements.');
    const proposal=await context.assistant.proposalForOrder(context.current.id,proposalId);
    check(proposal.status==='pending','Choose a pending Frankie proposal.');
    return persist(context,version,mergeFrankiePlacements(context.draft.document,proposal));
  });
}

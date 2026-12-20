'use server';

import { mergeFrankiePlacements, type DraftNegotiations } from '@/lib/order-assistant/working-order';
import { check, Conflict, InputError, object } from '@/lib/domain/types';
import { orderRuntime } from '@/lib/orders/runtime';
import { cleanOrderDocument, type OrderDocument } from '@/lib/orders/store';
import {workingOrder,persistWorkingOrder,type DraftVersion,type WorkingOrderReference} from '@/lib/order-assistant/working-order-store';
import { verifiedInputs } from '@/lib/orders/verified-inputs';
import { readBroadcastSlotCatalog } from '@/lib/orders/broadcast-slot-store';
import { MARKETS } from '@/lib/domain/catalogs';
import { StorageError } from '@/lib/store';

async function respond<T>(action:()=>Promise<T>) {
  try { return {value:await action()}; }
  catch(error) {
    if(error instanceof Conflict || error instanceof InputError || error instanceof StorageError)
      return {error:error.message};
    return {error:'Unable to complete this proposed order action. Check your access and reload.'};
  }
}

export async function openWorkingOrder(ref: WorkingOrderReference) {
  return respond(async()=>{
    const {runtime,current,draft}=await workingOrder(await orderRuntime(),ref);
    const [{data,error},history,catalog]=await Promise.all([
      runtime.admin.from('ff_order_assistant_proposals').select('id,created_at,changes:proposal->changes')
        .eq('order_id',current.id).eq('user_id',runtime.user.id).eq('proposal->>status','pending')
        .order('created_at',{ascending:false}).limit(20),
      verifiedInputs(runtime.admin,{clientId:current.clientId,marketId:ref.market,year:current.year-1},'past-broadcast'),
      readBroadcastSlotCatalog(runtime.admin,{clientId:current.clientId,marketId:ref.market}),
    ]);
    if(error)throw new StorageError('Unable to load Frankie’s reviewed proposals.');
    return {draft,currentDocument:current.document,history:history.records.map(row=>({...row.payload,source:row.source_ref})),
      slotEvidence:catalog?{catalog,history:history.records}:null,
      proposals:(data??[]).map(row=>({id:String(row.id),createdAt:String(row.created_at),sheet:object(row.changes)&&'sheet' in row.changes?String(row.changes.sheet??''):''}))};
  });
}

export async function saveWorkingOrder(ref: WorkingOrderReference, version: DraftVersion, document: OrderDocument, negotiations?:DraftNegotiations) {
  return respond(async()=>{
    const context=await workingOrder(await orderRuntime(),ref);
    return persistWorkingOrder(context,version,document,negotiations??context.draft.negotiations??{});
  });
}

export async function importFrankiePlacements(ref: WorkingOrderReference, version: DraftVersion, proposalId: string) {
  return respond(async()=>{
    const context=await workingOrder(await orderRuntime(),ref);
    check(context.draft.revision>0,'Save the working copy before adding Frankie’s placements.');
    const proposal=await context.assistant.proposalForOrder(context.current.id,proposalId);
    check(proposal.status==='pending','Choose a pending Frankie proposal.');
    return persistWorkingOrder(context,version,mergeFrankiePlacements(context.draft.document,proposal),context.draft.negotiations??{});
  });
}

export async function downloadWorkingOrderPdf(ref:WorkingOrderReference,raw:OrderDocument){
  return respond(async()=>{
    const {current}=await workingOrder(await orderRuntime(),ref);
    const document=cleanOrderDocument(raw,current);
    const name=String(MARKETS[ref.market]?.name??ref.market);
    const {renderOrderPdf}=await import('@/lib/orders/pdf');
    const bytes=await renderOrderPdf({...document,number:''},{[ref.market]:name},true,true,'Frankie’s Proposed Order');
    return Uint8Array.from(bytes).buffer;
  });
}

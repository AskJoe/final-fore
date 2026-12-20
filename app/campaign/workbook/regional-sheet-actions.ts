'use server';

import {AccessError} from '@/lib/access';
import {check, Conflict, InputError} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import {orderRuntime} from '@/lib/orders/runtime';
import {workingOrder, type WorkingOrderReference} from '@/lib/order-assistant/working-order-store';
import {regionalSheet,writeRegionalRationale} from '@/lib/order-assistant/regional-sheets';
import {marketTitle} from './hosted';
import {mirrorPublishedRationaleCharts} from './regional-order-grid';

export async function updateRationaleSheet(reference:WorkingOrderReference,savedAt:string) {
  try {
    const runtime=await orderRuntime();
    const context=await workingOrder(runtime,reference);
    const rationale=context.draft.rationale;
    check(rationale,'Save Frankie’s rationale in the app before updating Google Sheets.');
    if(rationale.createdAt!==savedAt) throw new Conflict('Frankie’s saved rationale changed. Reopen it before updating the sheet.');
    const campaign=await runtime.directoryStore.get(context.key);
    const assignment=campaign?.payload.markets?.find((market:{marketId:string;region:string})=>market.marketId===reference.market);
    check(assignment?.region,'Assign this market to a campaign region before updating its Google Sheet.');
    const id=regionalSheet(reference.campaign,assignment.region);
    check(id,'No Google Sheet is configured for this campaign region.');
    const stale=rationale.currentRevision!==context.current.revision||rationale.draftRevision!==context.draft.revision;
    const url=await writeRegionalRationale(id,reference.market,marketTitle(reference.market),rationale,stale,async()=>{
      const latest=await workingOrder(runtime,reference);
      const plan=await runtime.directoryStore.get(latest.key);
      if(latest.draft.rationale?.createdAt!==savedAt||latest.draft.revision!==context.draft.revision||
        latest.current.revision!==context.current.revision||
        !plan?.payload.markets?.some((market:{marketId:string;region:string})=>market.marketId===reference.market&&market.region===assignment.region))
        throw new Conflict('The campaign order or rationale changed. Reopen it before updating Google Sheets.');
    },(metadata,charts)=>mirrorPublishedRationaleCharts(metadata,reference.market,charts));
    return {value:{region:String(assignment.region),url}};
  } catch(error) {
    if(error instanceof AccessError||error instanceof InputError||error instanceof Conflict||error instanceof StorageError)
      return {error:error.message};
    return {error:'Unable to confirm this Google Sheet update.'};
  }
}

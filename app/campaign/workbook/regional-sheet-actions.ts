'use server';

import {AccessError} from '@/lib/access';
import {check, Conflict, InputError} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import {orderRuntime} from '@/lib/orders/runtime';
import {workingOrder, type WorkingOrderReference} from '@/lib/order-assistant/working-order-store';
import {regionalSheet,regionalSheetAccess,writeRegionalRationale} from '@/lib/order-assistant/regional-sheets';
import {prepareRationaleSections,rationaleSheetBatch,spotDecisionSheetBatch} from '@/lib/order-assistant/regional-sheet-layout';
import {marketTitle} from './hosted';
import {mirrorPublishedRationaleCharts} from './regional-order-grid';
import {readRegions} from './regions-actions';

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
    },(metadata,charts)=>[
      ...mirrorPublishedRationaleCharts(metadata,reference.market,charts),
      ...(rationale.decisions?.length?spotDecisionSheetBatch(metadata,
        (campaign?.payload.markets??[]).filter((market:{region:string})=>market.region===assignment.region).map((market:{marketId:string})=>market.marketId).sort(),
        [{id:reference.market,title:marketTitle(reference.market),rationale}]):[]),
    ]);
    return {value:{region:String(assignment.region),url}};
  } catch(error) {
    if(error instanceof AccessError||error instanceof InputError||error instanceof Conflict||error instanceof StorageError)
      return {error:error.message};
    return {error:'Unable to confirm this Google Sheet update.'};
  }
}

export async function publishMidRationales(campaign:string,market:string) {
  try {
    const snapshot=await readRegions(campaign,market);
    check(snapshot.region==='Mid'&&snapshot.markets?.length,'Choose a market in Mid.');
    const id=regionalSheet(campaign,'Mid');
    check(id,'No Google Sheet is configured for Mid.');
    const markets=snapshot.markets;
    const reports=markets.map(item=>{
      const rationale=item.rationale;
      check(rationale&&rationale.currentRevision===item.currentRevision&&rationale.draftRevision===item.proposalRevision,
        'Save a current rationale for '+item.title+' before publishing Mid.');
      return {id:item.id,title:item.title,rationale};
    });
    const sheet=await regionalSheetAccess(id),metadata=await sheet.read();
    const sections=prepareRationaleSections(metadata,reports);
    const requests=reports.flatMap(({id,title,rationale})=>{
      const batch=rationaleSheetBatch(sections.metadata,id,title,rationale,false);
      return [...batch.requests,...mirrorPublishedRationaleCharts(metadata,id,batch.publishedCharts)];
    });
    const latest=await readRegions(campaign,market);
    const version=(items:typeof snapshot.markets)=>items?.map(item=>[item.id,item.orderId,item.currentRevision,item.proposalRevision,item.rationale?.createdAt]);
    if(latest.region!=='Mid'||JSON.stringify(version(latest.markets))!==JSON.stringify(version(markets)))
      throw new Conflict('A Mid rationale changed during publication. Reopen the region and try again.');
    const decisions=spotDecisionSheetBatch(metadata,markets.map(item=>item.id).sort(),reports);
    await sheet.write([...sections.requests,...requests,...decisions]);
    return {value:{count:reports.length,url:'https://docs.google.com/spreadsheets/d/'+id+'/edit#gid=0'}};
  } catch(error) {
    return {error:error instanceof AccessError||error instanceof Conflict||error instanceof InputError||error instanceof StorageError?
      error.message:'Unable to confirm the Mid rationale publication.'};
  }
}

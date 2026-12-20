'use server';

import {check,Conflict,InputError} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import {regionalSheet,regionalSheetAccess} from '@/lib/order-assistant/regional-sheets';
import {readRegions} from './regions-actions';
import {regionalOrderGridBatch,regionalOrderGridLinks} from './regional-order-grid';
import type {RegionsOffers} from './regions-data';
import {readWorkbookView} from './view/read';

export async function readOrderGridLinks(campaign:string,market:string) {
  try {
    const {region}=await readRegions(campaign,market);
    if(region!=='Mid')return {};
    const id=regionalSheet(campaign,region);
    if(!id)return {};
    const sheet=await regionalSheetAccess(id);
    return {links:regionalOrderGridLinks(await sheet.read(),id)};
  } catch {
    return {error:'Unable to verify the Mid Google Sheet tabs.'};
  }
}

export async function refreshRegionalOrderGrids(campaign:string,market:string) {
  try {
    const snapshot=await readRegions(campaign,market);
    check(snapshot.region==='Mid'&&snapshot.markets,'Choose a market in the Mid region.');
    const id=regionalSheet(campaign,snapshot.region);
    check(id,'No Google Sheet is configured for Mid.');
    const sheet=await regionalSheetAccess(id);
    const marketRows=[];
    for(let offset=0;offset<snapshot.markets.length;offset+=4){
      marketRows.push(...await Promise.all(snapshot.markets.slice(offset,offset+4).map(async record=>{
        if(!record.orderId||!record.currentRevision)return {market:record};
        const query=new URLSearchParams({campaign,market:record.id,order:record.orderId,revision:String(record.currentRevision),part:'regions'});
        if(record.proposalRevision)query.set('proposalRevision',String(record.proposalRevision));
        const response=await readWorkbookView(query,AbortSignal.timeout(20000));
        if(response.status===409)throw new Conflict(record.title+' changed. Reopen the spreadsheet before refreshing.');
        if(!response.ok)throw new StorageError('Unable to load prices and ranked slots for '+record.title+'.');
        return {market:record,offers:await response.json() as RegionsOffers};
      })));
    }
    const latest=await readRegions(campaign,market);
    const versions=(markets:typeof snapshot.markets)=>markets?.map(record=>
      [record.id,record.orderId,record.currentRevision,record.proposalRevision]);
    if(latest.region!==snapshot.region||JSON.stringify(versions(latest.markets))!==JSON.stringify(versions(snapshot.markets)))
      throw new Conflict('A Mid order changed while preparing the export. Reopen the spreadsheet before refreshing.');
    const metadata=await sheet.read(true);
    await sheet.write(regionalOrderGridBatch(metadata,'Weed Man 2027',snapshot.region,2027,marketRows));
    const links=regionalOrderGridLinks(await sheet.read(),id);
    return {value:links};
  } catch (error) {
    return {error:error instanceof InputError||error instanceof Conflict||error instanceof StorageError?
      error.message:'Unable to refresh the Mid order tabs.'};
  }
}

'use server';

import {check,Conflict,InputError} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import {regionalSheet,regionalSheetAccess} from '@/lib/order-assistant/regional-sheets';
import {publishedRationaleReader} from '@/lib/order-assistant/regional-sheet-layout';
import {readRegions} from './regions-actions';
import {negotiationGridBatch,regionalOrderGridBatch,regionalOrderGridLinks,verifyOrderGridCharts} from './regional-order-grid';
import {negotiationPicks} from './regions-data';
import {readMarketRankedSlots} from './view/read';

export async function readMidSpreadsheet(campaign:string,market:string) {
  try {
    const {region,markets}=await readRegions(campaign,market);
    if(region!=='Mid'||!markets)return {};
    const id=regionalSheet(campaign,region);
    if(!id)return {rationaleError:'No Google Sheet is configured for Mid.'};
    const sheet=await regionalSheetAccess(id);
    const metadata=await sheet.read();
    const links=regionalOrderGridLinks(metadata,id);
    try {
      const reader=publishedRationaleReader(metadata,markets.map(item=>item.id));
      return {links,rationales:reader.read(await sheet.readValues(reader.ranges))};
    } catch {
      return {links,rationaleError:'Unable to read the published Mid rationales.'};
    }
  } catch {
    return {error:'Unable to verify the Mid Google Sheet tabs.'};
  }
}

export async function readRegionalNegotiations(campaign:string,market:string) {
  const snapshot=await readRegions(campaign,market);
  if(!snapshot.markets||!snapshot.region)return {error:snapshot.error??'Unable to load negotiation picks.'};
  const markets=[];
  for(let offset=0;offset<snapshot.markets.length;offset+=4) {
    markets.push(...await Promise.all(snapshot.markets.slice(offset,offset+4).map(async market=>{
      try {
        const offers=await readMarketRankedSlots(campaign,market,{includeRepContacts:true});
        return {id:market.id,title:market.title,picks:negotiationPicks(offers,snapshot.region==='Mid'),unavailable:offers?.unavailable??[],error:false};
      } catch {
        return {id:market.id,title:market.title,picks:[],unavailable:[],error:true};
      }
    })));
  }
  return {markets};
}

export async function refreshRegionalOrderGrids(campaign:string,market:string,scope:'orders'|'negotiations'|'all'='all') {
  try {
    const snapshot=await readRegions(campaign,market);
    check(snapshot.region==='Mid'&&snapshot.markets,'Choose a market in the Mid region.');
    const id=regionalSheet(campaign,snapshot.region);
    check(id,'No Google Sheet is configured for Mid.');
    const sheet=await regionalSheetAccess(id);
    const includeOrders=scope!=='negotiations',includeNegotiations=scope!=='orders';
    const marketRows=[];
    for(let offset=0;offset<snapshot.markets.length;offset+=4){
      marketRows.push(...await Promise.all(snapshot.markets.slice(offset,offset+4).map(async market=>({
        market,offers:await readMarketRankedSlots(campaign,market,{includeProposal:includeOrders,includeRepContacts:includeNegotiations}),
      }))));
    }
    const latest=await readRegions(campaign,market);
    const versions=(markets:typeof snapshot.markets)=>markets?.map(record=>
      [record.id,record.orderId,record.currentRevision,includeOrders?record.proposalRevision:null]);
    if(latest.region!==snapshot.region||JSON.stringify(versions(latest.markets))!==JSON.stringify(versions(snapshot.markets)))
      throw new Conflict('A Mid order changed while preparing the export. Reopen the spreadsheet before refreshing.');
    const metadata=await sheet.read(true);
    await sheet.write([
      ...(includeOrders?regionalOrderGridBatch(metadata,'Weed Man 2027',snapshot.region,2027,marketRows):[]),
      ...(includeNegotiations?negotiationGridBatch(metadata,snapshot.region,2027,marketRows):[]),
    ]);
    const updated=await sheet.read();
    if(includeOrders)verifyOrderGridCharts(updated);
    const links=regionalOrderGridLinks(updated,id);
    return {value:links};
  } catch (error) {
    return {error:error instanceof InputError||error instanceof Conflict||error instanceof StorageError?
      error.message:'Unable to refresh the Mid order tabs.'};
  }
}

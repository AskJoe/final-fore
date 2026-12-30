import {check} from '@/lib/domain/types';
import {calculatedOrderCpm} from '@/lib/orders/metrics';
import {cleanOrderDocument,orderTotal,type OrderDocument,type OrderLine,type RegionalOrder} from '@/lib/orders/store';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {pilotCampaign} from '../workbook/hosted';
import type {Campaign} from './data';

const markets=new Set(['epic3-iowa-city-cedar-rapids','epic3-springfield-ozarks']);

// Only legacy estimates whose workbook records a gross CPM. Contracted delivery,
// the historical workbook approval, and all other placements stay untouched.
export function displayEstimate(line:OrderLine){
 if(!markets.has(line.marketId)||line.media!=='Digital'||line.program!=='Core Display'||
    line.station!=='iHeart'||line.source||line.noCharge||line.rateApproval||line.feeBasisPoints!=null||
    line.inclusiveCapCents!=null||line.rate!=null||line.quantity!=null||!line.amount||
    line.workbook?.fixedCPM!==11.5||!line.workbook.terms.includes('gross · estimated'))return;
 const cpm=Math.round(line.workbook.fixedCPM*100);
 const impressions=Math.round(line.amount*1000/cpm);
 if(impressions!==line.impressions)return {id:line.id,cpm,impressions};
}

export function recalculateDisplay(doc:OrderDocument){
 const candidates=doc.lines.filter(line=>displayEstimate(line));
 check(candidates.length===1,'Review the current estimated Core Display line.');
 const target=candidates[0],estimate=displayEstimate(target)!;
 const next={...target,impressions:estimate.impressions};
 const result={...doc,lines:doc.lines.map(line=>line===target?
  {...next,calculatedCpm:calculatedOrderCpm(next)}:line)};
 check(orderTotal(result)===orderTotal(doc),'The order total must stay unchanged.');
 return result;
}

export async function saveDisplayEstimate(ctx:OrderRuntime,c:Campaign,order:RegionalOrder){
 check(c.id===pilotCampaign&&c.clientId==='epic3'&&c.year===2027&&!order.currentIssue,
  'Choose an editable Weed Man 2027 order.');
 const document=recalculateDisplay(order.document);
 cleanOrderDocument(document,order);
 return ctx.orders.saveRegionalOrder(ctx.user.id,{operationId:crypto.randomUUID(),
  id:order.id,expectedRevision:order.revision,document});
}

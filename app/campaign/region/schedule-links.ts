import type {RegionalOrder,OrderLine} from '@/lib/orders/store';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {readBroadcastSlotIdentities} from '@/lib/orders/broadcast-slot-store';
import {verifiedInputs} from '@/lib/orders/verified-inputs';
import {pilotCampaign} from '../workbook/hosted';
import {reviewedRenewalQuotes} from '../workbook/renewal-quotes';
import type {Campaign} from './data';
import {decisions,marketFor,quoteKey,type marketInputs} from './negotiations';
import {isDeepStrictEqual} from 'node:util';
import {description,catalogEntries,programSummary} from './placement-catalog';
import {canSaveBroadcastSchedule} from '@/lib/orders/spot-assignments';
import {isWorkbookDigitalPlan} from '@/lib/orders/workbook-digital-plan';

// Match imported placements only through reviewed identities. Never join on a program name or a price.
export async function scheduleLinks(ctx:OrderRuntime,c:Campaign,o:RegionalOrder,inputs?:ReturnType<typeof marketInputs>){
 const history={clientId:c.clientId,year:c.year-1,marketId:o.marketIds[0]};
 const paid=inputs?.paid??verifiedInputs(ctx.admin,history,'past-broadcast');
 const lines=[...o.document.lines,...o.removed];
 const [identities,entries,approved]=await Promise.all([
  paid.then(p=>readBroadcastSlotIdentities(ctx.admin,history,p.records)),
  inputs?.entries??catalogEntries(ctx,c,o.marketIds[0],true),
  lines.some(l=>l.rateApproval||l.source?.id.startsWith('rotation:'))?
   inputs?.saved??decisions(ctx,c,marketFor(c,o.marketIds[0])):[]
 ]);
 const sameDetails=(item:typeof entries[number],line:OrderLine)=>isDeepStrictEqual(
  {...item.details,audience:item.details.audience??null},{...description(line),audience:line.audience??null});
 const direct=(line:OrderLine)=>{
  const source=line.source;
  if(source?.id.startsWith('verified-digital:')||source?.id.startsWith('catalog:'))
   return {key:quoteKey(line.media,source.id,line.start,line.end)};
  if(!canSaveBroadcastSchedule(line))return;
  const slot=identities?.order(line,{orderId:o.id,revision:o.revision});
  const prior=identities?.prior(slot);
  const reviewed=c.id===pilotCampaign&&prior?reviewedRenewalQuotes[prior.id]:undefined;
  const research=source?.kind==='broadcast'?source.researchRowId:undefined;
  if(research||slot||reviewed)return {source:research,slot:slot?.id,reviewed};
 };
 function link(line:OrderLine){
  if(line.source?.id.startsWith('rotation:')){
   const decision=approved.find(d=>'rotation:'+d.id===line.source?.id&&d.media===line.media);
   return decision?{key:decision.quote_key}:undefined;
  }
  if(isWorkbookDigitalPlan(line))return {key:quoteKey('Digital',line.source!.id,line.start,line.end)};
  if(line.media!=='Digital'&&!canSaveBroadcastSchedule(line))return;
  const decision=approved.find(d=>d.id===line.rateApproval?.recordId&&d.media===line.media);
  if(decision)return {key:decision.quote_key};
  // The catalog owns the quote dates. The order owns the editable run dates.
  // An explicit source must never drift to a different, similar-looking offer.
  const sourceId=line.source?.id;
  if(line.media!=='Digital'&&sourceId?.startsWith('catalog:')){
   const item=entries.find(e=>'catalog:'+e.id===sourceId&&e.details.media===line.media&&!programSummary(e));
   return item?{key:quoteKey(line.media,sourceId,item.details.start,item.details.end)}:undefined;
  }
  const exact=direct(line);
  const entry=entries.find(e=>!programSummary(e)&&sameDetails(e,line));
  if(entry){
   const same=o.document.lines.filter(l=>sameDetails(entry,l));
   if(same.length<=1||!exact&&same.filter(l=>!direct(l)).length===1)
    return {key:quoteKey(line.media,'catalog:'+entry.id,line.start,line.end)};
  }
  return exact;
 }
 return Object.fromEntries(lines.map(line=>{
  const priceLink=link(line);
  if(priceLink)return [line.id,priceLink];
  // A single catalog placement can describe multiple order lines. Only its
  // note is shared here. matchQuote never treats noteKey as a price link.
  const matches=entries.filter(e=>sameDetails(e,line));
  const noteKey=matches.length===1?quoteKey(line.media,'catalog:'+matches[0].id,line.start,line.end):undefined;
  return [line.id,noteKey?{noteKey}:undefined];
 }));
}

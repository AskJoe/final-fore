import {z} from 'zod/v4';
import {check} from '@/lib/domain/types';
import {json,privateHeaders} from '@/lib/http';
import {recount} from '@/lib/orders/broadcast-delivery';
import {calculatedOrderCpm,orderLineCharges,splitInclusiveBudget} from '@/lib/orders/metrics';
import {loadBuyingPolicy} from '@/lib/orders/order-policy';
import {renderOrderPdf} from '@/lib/orders/pdf';
import {checkBuyingPolicy,publishedBroadcastQuotes,publishedSpotRate,verifyChangedOrderInputs} from '@/lib/orders/quote-check';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {canSaveBroadcastSchedule,projectBroadcastSchedule,spotAssignmentsSchema} from '@/lib/orders/spot-assignments';
import {cleanOrderDocument,type RegionalOrder,type OrderLine} from '@/lib/orders/store';
import {decisions,marketFor,quoteKey,catalogue} from './negotiations';
import {scheduleLinks} from './schedule-links';
import {catalogEntries,catalogLine} from './placement-catalog';
import {matchQuote} from './match-quote';
import {rangeLine} from './range-record';
import {marketTitle} from '../workbook/hosted';
import {type Campaign,digitalQuotes,orderView} from './data';
import {workingNumber} from '@/lib/orders/client-version';
import {checkWorkbookDigitalPlanAvailable,workbookDigitalPlans} from '@/lib/orders/workbook-digital-plan';
import {editableQuoteWindow,quoteScheduleWindow} from '@/lib/orders/quote-flight';
import {flightError,pricePeriod} from './flight-edit';

export function priceForSchedule(line:OrderLine,approval:{id:string;approved_rate:number|null}){
 const rate=approval.approved_rate;
 check(rate!=null&&rate>0,'Approve a price in Negotiations first.');
 const next={...line};
 if(line.media==='Digital'){
  const bp=line.feeBasisPoints;
  next.amount=bp==null?rate:splitInclusiveBudget(rate,bp,line.feeBasis).base;
  next.inclusiveCapCents=bp==null?undefined:rate;
 }else{
  check(canSaveBroadcastSchedule(line),'Select a placement with a rate per spot.');
  next.rateApproval={recordId:approval.id,originalRate:line.rateApproval?.originalRate??line.rate!,rate};
  next.rate=rate;next.amount=null;
 }
 next.calculatedCpm=calculatedOrderCpm(next);
 return next;
}
const edit=z.object({
 approval:z.string().max(1200).optional(),restore:z.string().optional(),lineId:z.string().optional(),source:z.string().optional(),media:z.enum(['TV','Radio','Digital']),
 start:z.string(),end:z.string(),rate:z.number().int().nullable(),total:z.number().int().nullable(),
 scheduleStart:z.string().optional(),scheduleEnd:z.string().optional(),
 flightEdit:z.boolean().optional(),
 weekly:z.record(z.string(),z.number().int()).optional()
});
export const draft=z.object({action:z.enum(['save','pdf']),lines:z.array(edit).max(200),removed:z.array(z.string()).max(200),
 header:z.object({number:z.string(),date:z.string(),buyer:z.string(),buyerEmail:z.string(),billing:z.string(),terms:z.string()}).partial()});

export async function change(ctx:OrderRuntime,o:RegionalOrder,raw:unknown,flight:{start:string;end:string},campaign:Campaign,
 recovery?:{operationId:string;tabRevision:number}){
 const parsed=draft.safeParse(raw);
 check(parsed.success,'Check the order fields, rates and spot counts.');
 const input=parsed.data,doc=o.document;
 const scope={clientId:o.clientId,year:o.year,marketId:o.marketIds[0]};
 const persist=async(document:typeof doc)=>{
  const saved=await ctx.orders.saveRegionalOrder(ctx.user.id,{operationId:recovery?.operationId??crypto.randomUUID(),id:o.id,expectedRevision:o.revision,document});
  const view=orderView(saved);
  // Already-open clients accept exactly one increment per successful save.
  // Keep the real database version separate from the tab's local counter.
  return json(recovery?{...view,savedRevision:saved.revision,
   revision:recovery.tabRevision+(saved.revision-o.revision)}:view);
 };
 const market=marketFor(campaign,scope.marketId);
 const quoteFlight={...flight,campaignId:campaign.id};
 const saved=await decisions(ctx,campaign,market);
 const approvals=new Map(saved.filter(d=>d.approved_rate!=null).map(d=>[d.quote_key,d]));
 const existing=input.lines.some(e=>e.lineId||e.restore);
 const checkLinks=existing&&(approvals.size||input.lines.some(e=>e.approval||e.weekly));
 const links=checkLinks?await scheduleLinks(ctx,campaign,o):{};
 const needRanges=input.lines.some(e=>e.source?.startsWith('rotation:'))||
  [...doc.lines,...o.removed].some(l=>l.source?.id.startsWith('rotation:'));
 const offers=checkLinks||needRanges?await catalogue(ctx,campaign,market,AbortSignal.timeout(20000)):undefined;
 const cards=offers?.cards??[];
 const originalTerms:OrderLine[]=[];
 const validatedFlights=new Map<string,{start:string;end:string}>();
 const keyFor=(line:OrderLine)=>matchQuote(links[line.id],line.media,line.start||doc.start,line.end||doc.end,cards);
 const assigned=new Set<string>();
 function linkedKey(line:OrderLine){
  const key=keyFor(line);
  if(!key)return;
  // Only a published broadcast quote may price multiple verified split flights.
  if(assigned.has(key)&&!cards.some(card=>card.key===key))return;
  assigned.add(key);
  return key;
 }
 const originalKeys=new Map(o.document.lines.map(line=>[line.id,linkedKey(line)]));
 const catalog=input.lines.some(e=>!e.lineId&&!e.restore&&e.source?.startsWith('catalog:'))?
  await catalogEntries(ctx,campaign,market.id):[];
 const policy=catalog.length||needRanges?(await loadBuyingPolicy(ctx.admin,scope)).effective:undefined;
 // Accept line references and explicit schedule edits only. Never replace a stored
 // source, historical schedule or approval with the display model from the browser.
 const byId=new Map(doc.lines.map(l=>[l.id,l]));
 const removed=new Set(input.removed);
 const lines:OrderLine[]=[],restored:OrderLine[]=[];
 const reusable=new Map(o.removed.map(l=>[l.id,l]));
 const directory=(await ctx.share.directory()).data;
 for(const e of input.lines){
  let key:string|undefined;
  let newCatalogLine=false;
  let newWorkbookPlan=false;
  let line=e.lineId?byId.get(e.lineId):undefined;
  if(e.lineId){
   check(line&&!removed.has(e.lineId)&&line.media===e.media,'Review the original line before saving.');
   byId.delete(e.lineId);
  }else if(e.restore){
   line=reusable.get(e.restore);
   check(line&&line.media===e.media,'This removed placement is no longer available.');
   reusable.delete(e.restore);
   restored.push(line);
  }else{
   check(e.source,'Choose a verified placement.');
   if(e.source.startsWith('rotation:')){
    const range=offers?.ranges.find(r=>r.id===e.source);
    check(range&&range.media===e.media&&range.start===e.start&&range.end===e.end,'Review this negotiated range and its flight.');
    const approval=approvals.get(range.key);
    check(approval?.approved_rate&&approval.media===e.media&&'rotation:'+approval.id===range.id,'Approve this range before scheduling.');
    check(e.weekly&&Object.values(e.weekly).some(n=>n>0),'Schedule at least one spot for this range.');
    line=rangeLine(range,market.id,approval.approved_rate);
    key=range.key;
   }else if(e.source.startsWith('workbook-plan:')){
    const planned=workbookDigitalPlans(campaign,market.id,flight).find(candidate=>candidate.id===e.source);
    check(planned&&e.source===planned.id&&e.media===planned.media&&
     e.start===planned.start&&e.end===planned.end,'Select the workbook draft in its original market and flight.');
    checkWorkbookDigitalPlanAvailable(planned,[...lines,...byId.values()].filter(l=>!removed.has(l.id)));
    checkBuyingPolicy((await loadBuyingPolicy(ctx.admin,scope)).effective,planned);
    line={...planned,id:crypto.randomUUID()};
    newWorkbookPlan=true;
   }else if(e.source.startsWith('catalog:')){
    const item=catalog.find(row=>'catalog:'+row.id===e.source);
    check(item&&item.details.media===e.media,'Select a placement in this market.');
    const base=catalogLine(item,market.id);
    key=quoteKey(e.media,base.id,base.start,base.end);
    const approval=approvals.get(key);
    check(approval?.approved_rate&&approval.media===e.media,'Approve a price for this placement first.');
    line={...base,id:crypto.randomUUID(),rate:e.media==='Digital'?null:approval.approved_rate};
    newCatalogLine=true;
   }else if(e.media==='Digital'){
    const quote=(await digitalQuotes(ctx,scope)).find(q=>q.line.id===e.source&&!q.replacesLineId);
    check(quote,'This digital quote is unavailable.');
    line={...quote.line,id:crypto.randomUUID()};
    key=quoteKey(e.media,e.source,line.start,line.end);
   }else{
    const quotes=await publishedBroadcastQuotes(ctx.supabase,directory,scope,e.media,e.source,quoteFlight);
    const matches=quotes.filter(q=>q.start===e.start&&q.end===e.end&&publishedSpotRate(q)!=null);
    check(matches.length===1,'Choose a unique verified rate and flight.');
    const q=matches[0];
    key=quoteKey(e.media,e.source,q.start,q.end);
    const tieredQuote=q.source?.facts?.some(f=>f.label==='Selected period start');
    const booking=quoteScheduleWindow(flight,{quoteStart:q.start,quoteEnd:q.end,tieredQuote});
    check(e.flightEdit||e.scheduleStart===undefined||booking.start===e.scheduleStart&&booking.end===e.scheduleEnd,'Reload to review the campaign flight.');
    line={...q,id:crypto.randomUUID(),...booking,
     amount:null,quantity:null,...recount(q,null)};
   }
   const added=e.flightEdit?{...line,start:e.scheduleStart||line.start,end:e.scheduleEnd||line.end}:line;
   check(![...lines,...doc.lines.filter(l=>!removed.has(l.id))].some(l=>l.media===added.media&&l.source?.researchRowId===e.source&&
    l.start<=added.end&&l.end>=added.start),'This quote is already on the order.');
  }
  if(e.flightEdit){
   check(e.weekly&&canSaveBroadcastSchedule(line)&&e.scheduleStart&&e.scheduleEnd,'Enter flight dates and weekly spots for a broadcast placement.');
   const next={start:e.scheduleStart,end:e.scheduleEnd};
   const sourceKey=e.lineId?originalKeys.get(e.lineId):e.restore?keyFor(line):key;
   const card=cards.find(c=>c.key===sourceKey);
   const error=flightError(next,pricePeriod(line.source?.facts))||flightError(next,card);
   check(!error,error);
   if(sourceKey&&card){
    const currentId=line.id;
    check(!doc.lines.some(other=>other.id!==currentId&&!removed.has(other.id)&&
     keyFor(other)===sourceKey&&other.start<=next.end&&other.end>=next.start),
     'This quote already has a separate placement in that flight.');
   }
   validatedFlights.set(line.id,next);
   line={...line,...next};
  }
  if(e.weekly&&(!e.restore||Object.keys(e.weekly).length||e.flightEdit)){
   check(canSaveBroadcastSchedule(line),'Select a placement with a rate per spot.');
   if(!e.flightEdit&&(e.lineId||e.restore)){
    const sourceKey=e.lineId?originalKeys.get(e.lineId):keyFor(line);
    const card=cards.find(c=>c.key===sourceKey);
    if(card){
     const booking=editableQuoteWindow(flight,line,card);
     if(booking.start===e.scheduleStart&&booking.end===e.scheduleEnd&&(booking.start!==line.start||booking.end!==line.end)){
      const editedLineId=line.id;
      check(!doc.lines.some(other=>other.id!==editedLineId&&!removed.has(other.id)&&
       keyFor(other)===sourceKey&&other.start<=booking.end&&other.end>=booking.start),
       'This quote already has a separate placement in that flight.');
      validatedFlights.set(line.id,booking);
      line={...line,...booking};
     }
    }
   }
   const spots=spotAssignmentsSchema.safeParse({dated:{},weekly:e.weekly});
   check(spots.success,'Check weekly spot counts.');
   const projected=projectBroadcastSchedule(line,doc,spots.data);
   check(projected.line,projected.error||'Check the schedule.');
   if(e.flightEdit&&line.spotsPerWeek&&line.spotsPerWeek===projected.line.spotsPerWeek)
    projected.line.spotsPerDay=line.spotsPerDay;
   line=projected.line;
  }
  // Validate the published placement and weekly schedule first. Only a stored
  // approval for this exact quote may replace its price in the outgoing draft.
  if(line.source?.id.startsWith('rotation:')){
   const sourceId=line.source.id;
   const range=offers?.ranges.find(r=>r.id===sourceId);
   const approval=range&&approvals.get(range.key);
   check(range&&approval?.approved_rate&&'rotation:'+approval.id===range.id&&approval.media===line.media&&
    !flightError(line,range.pricePeriod)&&range.days===line.days&&range.station===line.station&&
    range.program===line.program&&range.format===line.format&&range.audience===line.audience,
    'Review the original programs and approved terms for this range.');
   check(!lines.some(l=>l.source?.id===range.id),'This time range is already on the order.');
   key=range.key;
   checkBuyingPolicy(policy,line,line.workbook?.weekly?.split(' ').map(Number).filter(Boolean));
  }else if(newCatalogLine){
   // A catalog description has no published price. The price comes exclusively
   // from the member approval above, with the normal media and schedule policy.
   checkBuyingPolicy(policy,line,Object.values(e.weekly??{}).filter(n=>n>0));
  }else if(!newWorkbookPlan)originalTerms.push(line);
  if(e.lineId)key=originalKeys.get(e.lineId);
  if(e.restore)key=linkedKey(line);
  const approved=key?approvals.get(key):undefined;
  // An older tab opened after a date edit may have loaded this saved catalog
  // line without its offer. Only accept its existing, still-approved spot rate.
  const detached=approved&&e.approval===undefined&&e.source===undefined&&(e.lineId||e.restore)&&
   line.media!=='Digital'&&line.source?.id.startsWith('catalog:')&&!line.rateApproval&&
   approved.media===line.media&&approved.approved_rate===line.rate&&e.rate===line.rate;
  check(e.approval===approved?.quote_key||detached,'The approved price changed. Reload to review this placement.');
  // Imported rows can match a catalog entry by their original description
  // alone. Preserve that exact decision before a flight edit changes the match.
  const pinApproval=validatedFlights.has(line.id)&&!line.rateApproval&&!line.source?.id.startsWith('catalog:')&&
   offers?.unquoted.some(item=>item.key===key);
  if(approved&&!(newCatalogLine&&line.media!=='Digital')&&(pinApproval||
    (canSaveBroadcastSchedule(line)?line.rate:orderLineCharges(line).due)!==approved.approved_rate)){
   check(approved.media===line.media,'The approved price is for another medium.');
   line=priceForSchedule(line,approved);
  }
  check(line.media==='Digital'||line.rate===e.rate,'The spot rate changed. Reload to review this placement.');
  check(orderLineCharges(line).due===e.total,'Order amount changed. Check the rate and weekly spots before saving.');
  lines.push(line);
 }
 check(byId.size===removed.size&&[...byId.keys()].every(id=>removed.has(id)),'A saved line is missing. Review the current order.');
 const header={...doc,...input.header,lines};
 if(o.issues.length)header.number=workingNumber({...o,document:header});
 const validated=cleanOrderDocument(header,o);
 const document={...doc,...Object.fromEntries(Object.keys(input.header).map(k=>[k,validated[k as keyof typeof validated]])),number:validated.number,lines};
 const previousLines=[...doc.lines,...restored].map(line=>({...line,...validatedFlights.get(line.id)}));
 await verifyChangedOrderInputs(ctx.admin,ctx.supabase,directory,scope,{...document,lines:originalTerms},{...doc,lines:previousLines},market=>loadBuyingPolicy(ctx.admin,market).then(r=>r.effective),quoteFlight,validatedFlights);
 if(input.action==='pdf'){
  const bytes=await renderOrderPdf(document,{[scope.marketId]:marketTitle(scope.marketId)},true,true);
  return new Response(new Uint8Array(bytes),{headers:{...privateHeaders,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Media-Order-draft.pdf"'}});
 }
 return persist(document);
}

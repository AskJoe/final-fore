import {offerWindow,orderTime} from '@/lib/orders/order-time';
export {offerWindow,orderTime} from '@/lib/orders/order-time';
import {sha256} from '@noble/hashes/sha2.js';
import {bytesToHex} from '@noble/hashes/utils.js';
import {cellText,measurementValue} from '@/lib/broadcast/view';
import type {CellValue} from '@/lib/broadcast/workbook';
import {orderLineCharges} from '@/lib/orders/metrics';
import {weeklyAssignmentCounts,type SpotAssignments} from '@/lib/orders/spot-assignments';
import {placementLabel} from '@/lib/orders/placement-label';
import {deliveryBasis} from './broadcast-delivery';
import {pricePeriod} from './quote-flight';
import {withBroadcastDelivery} from './metrics';
import {savedRadioSplit} from '@/lib/orders/client-radio';
import type {broadcastOrderResearch} from '@/lib/orders/sources';
import type {PriorBroadcastPlacement} from '@/lib/orders/verified-inputs';
import {priorPlacementMatcher,priorRateMatcher,type PriorRate} from '@/lib/orders/prior-broadcast';
import {validOrderDate} from '@/lib/orders/dates';
import type {OrderDocument,OrderLine} from '@/lib/orders/store';
import type {BroadcastOrderRevision,BroadcastSlotIdentities} from '@/lib/orders/broadcast-slot-identities';
import {broadcastShortlist} from '@/lib/orders/broadcast-shortlist';

type Medium='TV'|'Radio';
type Research=Awaited<ReturnType<typeof broadcastOrderResearch>>;
type Sheets=Record<Medium,Research|null>;
const media=['TV','Radio'] as const;
const week=7*86400000;
function dateAt(start:string,day:number){
 return new Date(Date.parse(start)+day*86400000).toISOString().slice(0,10);
}
function monday(date:string){
 return dateAt(date,-(new Date(date).getUTCDay()+6)%7);
}
function dateRange(doc:OrderDocument){
 const starts=[doc.start,...doc.lines.map(l=>l.start)].filter(validOrderDate).sort();
 const ends=[doc.end,...doc.lines.map(l=>l.end)].filter(validOrderDate).sort();
 if(!starts.length||!ends.length||starts[0]>ends.at(-1)!)throw Error('Market order flight dates are unavailable.');
 return {start:monday(starts[0]),end:ends.at(-1)!};
}
const number=(value:number|null|undefined)=>value!=null&&Number.isFinite(value)&&value>0?value:null;
const money=(value:CellValue|undefined)=>typeof value==='object'&&value!==null&&/^USD(?:\s*(?:\/|per)\s*spot)?$/i.test(value.unit)
 ?(number(value.value)==null?null:Math.round(value.value!*100)):null;
const text=(value:CellValue|undefined)=>cellText(value??null);
const sourceFact=(line:OrderLine,label:string)=>String(line.source?.facts?.find(f=>f.label===label)?.value??'');

function printFields(line:OrderLine,year:number){
 const genre=sourceFact(line,'Genre')||sourceFact(line,'Station format');
 const network=sourceFact(line,'Network')||sourceFact(line,'Affiliation');
 return {id:line.id,marketId:line.marketId,media:line.media,station:line.station,program:placementLabel(line,year),
  days:line.days,start:line.start,end:line.end,format:line.format,rate:line.rate,quantity:line.quantity,
  amount:line.amount,impressions:line.impressions,noCharge:line.noCharge,notes:'',
  audience:line.audience,weeks:line.weeks,spotsPerWeek:line.spotsPerWeek,spotsPerDay:line.spotsPerDay,
  radioSplit:savedRadioSplit(line)??null,
  pendingSpots:line.spotAssignments?.pending,
  feeBasisPoints:line.feeBasisPoints,inclusiveCapCents:line.inclusiveCapCents,feeBasis:line.feeBasis,
  ...(line.workbook&&{workbook:{weekly:line.workbook.weekly,approved:line.workbook.approved}}),
  ...(line.media==='TV'&&network?{source:{facts:[{label:'Network',value:network}]}}:{}),
  plan:{genre,affiliation:network}};
}
function card(input:{id:string;medium:Medium;station:string;program:string;slot:string;window:ReturnType<typeof offerWindow>;
 rate:number|null;audience:number|null;quoted:number|null;status:string;genre:string;source:string;record:string;book:string;
 flight:string;quoteStart?:string;quoteEnd?:string;tieredQuote?:boolean;reason:string;fixed?:boolean;priorRate?:number|null;
 locator?:string;sourceName?:string;approvedRate?:number;scheduleWindow?:ReturnType<typeof orderTime>;
 format?:string;priorCpm?:number|null;researchRowId?:string;ratingDemo?:string;quotedSpotsPerWeek?:number;onPriorOrder?:boolean;priorRateSource?:string;
 sourceType?:string;quotedImpressionsPerSpot?:number;submittedBasis?:string;radioDisplayGenre?:string;
 comparisonPaid?:{rate:number;cpm:number|null;impressionsPerSpot:number|null};
 negotiation?:OrderLine['negotiation'];repRate?:number|null;repQuoteId?:string;repImpressions?:number|null;
 slotId?:string;priorRateId?:string;priorImpressionsPerSpot?:number|null;invalidQuoteDates?:boolean;publishedRate?:boolean}){
 const {window,quoted,reason,...fields}=input;
 return {...fields,...window,quote:quoted,negotiated:input.approvedRate??(quoted!=null&&input.rate!=null&&input.rate<quoted?input.rate:null),
  negotiationTarget:input.approvedRate==null&&input.priorRate!=null&&input.rate!=null&&input.rate>input.priorRate?input.priorRate:null,
  cpm:input.audience&&input.rate!=null?input.rate*1000/input.audience:null,submitted:input.audience,
  basis:input.book||'Saved order or submitted quote',demo:'See source',coverage:null,mapping:'',ratingRefs:[],
  why:reason?[reason]:[],components:{audience:0,efficiency:0,price:0},shortlist:false};
}
type Offer=ReturnType<typeof card>;
const submittedImpressions=(offer:Offer)=>offer.submitted??offer.quotedImpressionsPerSpot??null;
function placementQuote(quotes:Offer[],line:OrderLine,flight:Pick<OrderDocument,'start'|'end'>,slotId?:string,reviewedId?:string){
 const source=line.source?.kind==='broadcast'?line.source:undefined;
 const linked=quotes.filter(q=>q.medium===line.media&&q.slotId&&q.slotId===slotId);
 const candidates=linked.length?linked:quotes.filter(q=>q.medium===line.media&&(
  reviewedId?q.id===reviewedId:source?.researchRowId&&source.researchRowId===q.researchRowId&&
   source.id===q.source&&source.locator===q.locator&&(!q.slotId||!slotId||q.slotId===slotId)));
 const start=line.start||flight.start,end=line.end||flight.end;
 const applicable=candidates.filter(q=>q.tieredQuote===false||
  !q.invalidQuoteDates&&(!q.quoteStart||q.quoteStart<=start)&&(!q.quoteEnd||end&&q.quoteEnd>=end));
 const first=applicable[0];
 return first&&applicable.every(q=>q.rate===first.rate&&submittedImpressions(q)===submittedImpressions(first))?first:null;
}
type DatasetOptions={
 market:string;marketId:string;orderId:string;campaign:string;revision:number;year:number;budget:number;
 sheets?:Sheets;unavailable?:Medium[];priorRates?:Partial<Record<Medium,PriorRate[]>>;
 includeResearch?:boolean;orderSource?:string;
 priorPlacements?:PriorBroadcastPlacement[];
 identities?:BroadcastSlotIdentities|null;
 identityOrder?:BroadcastOrderRevision;
 renewalQuotes?:Record<string,string>;
 comparisonRevisions?:Map<string,number>;
};

export function heatMapDataset(doc:OrderDocument,options:DatasetOptions){
 const {market,marketId,orderId,campaign,revision,year,budget,sheets,unavailable,identities}=options;
 const flight=dateRange(doc);
 const orderSource=options.orderSource??'Saved market order';
 const sources:Record<string,{name:string}>={saved:{name:orderSource}};
 const columns={TV:[] as string[],Radio:[] as string[]};
 const records:{id:string;source:string;loc:string;market:string;med:Medium;kind:string;c:CellValue[];card:string|null}[]=[];
 const cards:ReturnType<typeof card>[]=[];
 const onPriorOrder=priorPlacementMatcher(options.priorPlacements??[]);
 const priorRate={TV:priorRateMatcher('TV',options.priorRates?.TV??[]),Radio:priorRateMatcher('Radio',options.priorRates?.Radio??[])};
 for(const medium of media){
  const sheet=sheets?.[medium];
  if(!sheet)continue;
  const labels=sheet.columns.map(c=>c.label);
  columns[medium]=labels;
  for(const row of sheet.rows){
   const id=medium+':'+row.id;
   const value=(label:string)=>row.cells[labels.indexOf(label)];
   const station=text(value('Station'));
   const slot=text(value(medium==='TV'?'Schedule':'Daypart'));
   const program=text(value('Program'))||row.program;
   const audience=number(measurementValue(value(medium==='TV'?'Audience count':'AQH (people)')));
   const source=row.source?.id||'unattributed';
   const sourceName=row.source?.title||'Broadcast research';
   if(options.includeResearch)sources[source]={name:sourceName};
   const kind=text(value('Source type'))||'Broadcast research';
   const quoted=money(value('Spot rate'));
   const periods=row.periods?.length?row.periods.map(({line})=>line):[row.line];
   const valid=periods.filter(line=>line&&line.rate!=null&&line.rate>0);
   const choices=valid.length?valid:quoted!=null?[null]:[];
   for(const [index,line] of choices.entries()){
    if(!station)continue;
    const rate=line?.rate??quoted;
    const window=offerWindow(line?.days??'',slot,program);
    const eligible=!!(line&&line.start&&line.end&&audience&&window.days.length&&rate);
    const format=line?.format||text(value('Spot (sec)'));
    const identity=line?identities?.quote(line):undefined;
    const matched=identities?.prior(identity);
    const prior=identities?matched:priorRate[medium](station,program,line?.days??'',slot,format);
    const statedDates=medium==='TV'?text(value('Effective dates')):'';
    const quotedWeeks=medium==='Radio'&&line?.start&&line.end
      ? Math.floor((Date.parse(line.end)-Date.parse(line.start))/week)+1:0;
    const grossImpressions=quotedWeeks===1?number(measurementValue(value('Gross impressions'))):null;
    const weeklySpots=number(line?.spotsPerWeek);
    cards.push(card({id:id+':'+index,medium,station,program,slot,window,rate,quoted,audience,
      status:eligible?'Eligible':'Review',fixed:rate==null,
      source,record:id,sourceName,sourceType:kind,locator:row.source?.locator,
      book:text(value(medium==='TV'?'Book / service':'Period'))||text(value('Book')),
      genre:(medium==='Radio'?row.radioDisplayGenre:undefined)||row.stationFormat||text(value('Genre')),flight:line?.start&&line.end?line.start+' – '+line.end:text(value(medium==='TV'?'Effective dates':'Quoted flight')),
      quoteStart:line?.start&&validOrderDate(line.start)?line.start:undefined,
      quoteEnd:line?.end&&validOrderDate(line.end)?line.end:undefined,
      ...(medium==='Radio'&&{submittedBasis:text(value('Coverage')),radioDisplayGenre:row.radioDisplayGenre,
        ...(grossImpressions&&weeklySpots&&{quotedImpressionsPerSpot:grossImpressions/weeklySpots})}),
      invalidQuoteDates:!!statedDates&&!(line?.start&&line.end),
      tieredQuote:!!pricePeriod(line?.source?.facts),
      publishedRate:!!line,
      priorRate:prior?.rate??null,priorCpm:prior?.cpm??null,priorRateSource:prior?.source,
      slotId:identity?.id,priorRateId:matched?.id,priorImpressionsPerSpot:prior?.impressionsPerSpot,
      onPriorOrder:identities?identities.onPriorOrder(identity):!!prior||onPriorOrder(medium,station,program,line?.days??'',slot),
      format,researchRowId:row.id, ratingDemo:text(value('Audience definition'))||text(value('Audience')),quotedSpotsPerWeek:line?.spotsPerWeek??undefined,
      reason:eligible?'':'Confirm the quote, applicable dates, or ratings before buying.'}));
   }
   if(options.includeResearch)records.push({id,source,loc:row.source?.locator??'',market,med:medium,kind,c:row.cells,
    card:station&&choices.length?id+':0':null});
  }
 }
 // Match the rep's submission independently of order pricing and radio book estimates.
 const quotes=cards.slice();
 const picks:Record<string,{row:number;station:string;program:string;rate:number|null;weekly:number[];spots:number;start:string;end:string;
  cost:number;impressions:number|null;pending:boolean;timing:string;assignments?:SpotAssignments;original:ReturnType<typeof printFields>}>={};
 const digital=[];
 for(const [index,line] of doc.lines.map(withBroadcastDelivery).entries()){
  const detail=printFields(line,year);
  const charges=orderLineCharges(line);
  if(line.media==='Digital'){
   digital.push({...detail,cost:charges.due,fee:charges.fee});
   continue;
  }
  const id='saved:'+line.id;
  const medium=line.media;
  const slot=sourceFact(line,'Schedule')||sourceFact(line,'Daypart')||line.program;
  const basis=deliveryBasis(line);
  const audience=basis?number(basis.impressions/basis.spots):null;
  const window=offerWindow(line.days,slot,line.program);
  const scheduleWindow=window.days.length?undefined:orderTime(line.days,slot,line.program);
  const start=validOrderDate(line.start)?monday(line.start):flight.start;
  const end=line.end||flight.end;
  const spots=line.quantity??0;
  const range=1+Math.floor((Date.parse(end)-Date.parse(start))/week);
  const assignments=line.spotAssignments&&weeklyAssignmentCounts(line.spotAssignments);
  const explicit=line.workbook?.weekly.trim();
  const weekly=assignments?Array.from({length:Math.min(53,Math.max(0,range))},(_,index)=>assignments[dateAt(start,index*7)]??0):
   explicit&&/^\d+( +\d+)*$/.test(explicit)?explicit.split(/ +/).map(Number):
   line.weeks&&line.weeks<=53&&line.spotsPerWeek?Array<number>(line.weeks).fill(line.spotsPerWeek):[];
  const dated=weekly.length===range&&weekly.reduce((sum,n)=>sum+n,0)===spots;
  const pending=line.spotAssignments?!!line.spotAssignments.pending:spots>0&&!dated;
  picks[id]={row:index,station:line.station,program:detail.program,rate:line.rate,spots,start,end,weekly,
   cost:charges.due??0,impressions:line.impressions,pending,timing:pending?'Weeks need assignment':'',assignments:line.spotAssignments,original:detail};
  columns[medium]=columns[medium].length?columns[medium]:['Station','Program','Schedule','Spot rate','Audience count'];
  const researchKey='saved:'+medium+':'+line.id;
  const c=columns[medium].map(label=>label==='Station'?line.station:label==='Program'?detail.program:
   label==='Schedule'||label==='Daypart'?slot:label==='Spot rate'&&line.rate!=null?{value:line.rate/100,unit:'USD',locator:'',raw:String(line.rate/100)}:
   label==='Audience count'||label==='AQH (people)'?audience:null);
  records.push({id:researchKey,source:'saved',loc:(options.orderSource?'Source revision ':'Revision ')+revision,market,med:medium,kind:options.orderSource??'Saved order',c,card:id});
  const identity=identities?.order(line,options.identityOrder??{orderId,revision});
  const matched=identities?.prior(identity);
  const prior=identities?matched:priorRate[medium](line.station,detail.program,line.days,slot,line.format);
  const reviewed=options.comparisonRevisions?.get(line.id);
  const comparisonSlot=identity??(reviewed?identities?.order(line,{orderId,revision:reviewed}):undefined);
  const paid=identities?.prior(comparisonSlot);
  const rep=placementQuote(quotes,line,doc,comparisonSlot?.id,paid?options.renewalQuotes?.[paid.id]:undefined);
  cards.unshift(card({id,medium,station:line.station,program:detail.program,slot,window,rate:line.rate,quoted:line.rateApproval?.originalRate??line.rate,approvedRate:line.rateApproval?.rate,audience,
   ...(!identity&&paid&&{comparisonPaid:{rate:paid.rate,cpm:paid.cpm,impressionsPerSpot:paid.impressionsPerSpot}}),
   negotiation:line.negotiation,repQuoteId:rep?.id,repRate:rep?.rate??null,repImpressions:rep?submittedImpressions(rep):null,
   source:'saved',record:researchKey,scheduleWindow,book:sourceFact(line,'Book'),flight:[line.start,line.end].filter(Boolean).join(' – '),
   priorRate:prior?.rate??null,priorCpm:prior?.cpm??null,priorRateSource:prior?.source,
   slotId:identity?.id,priorRateId:matched?.id,priorImpressionsPerSpot:prior?.impressionsPerSpot,
   onPriorOrder:identities?identities.onPriorOrder(identity):!!prior||onPriorOrder(medium,line.station,detail.program,line.days,slot),
   genre:detail.plan.genre,status:'Scheduled',reason:line.quantity?'Saved placement':'Schedule pending',
   fixed:line.noCharge||line.rate==null||line.amount!=null&&line.amount!==spots*line.rate}));
 }
 for(const medium of media){
  const rows=cards.filter(item=>item.medium===medium);
  const peak=Math.max(1,...rows.map(item=>item.audience??0));
  const minCpm=Math.min(...rows.flatMap(item=>item.cpm?[item.cpm]:[]));
  const minRate=Math.min(...rows.flatMap(item=>item.rate?[item.rate]:[]));
  for(const item of rows)item.components={
   audience:50*(item.audience??0)/peak,efficiency:item.cpm?50*minCpm/item.cpm:0,price:item.rate?50*minRate/item.rate:0};
 }
 const shortlist=broadcastShortlist(cards.filter(item=>!item.id.startsWith('saved:')),
  validOrderDate(doc.start)&&validOrderDate(doc.end)?{start:doc.start,end:doc.end}:flight);
 [...shortlist.tv,...shortlist.radio].forEach(item=>{item.shortlist=true});
 const source=bytesToHex(sha256(new TextEncoder().encode(JSON.stringify([campaign,orderId,revision,cards.map(item=>item.id),digital.map(item=>item.id)])))).slice(0,16);
 const {number:orderNumber,date,clientName,terms,start,end}=doc;
 return {application:true,market,marketId,orderId,source,year,cards,budget,campaign:flight,digital,slotCatalogRevision:identities?.revision,
  research:{records,sources,columns,unavailable:unavailable??[]},krista:{picks,revision},order:{number:orderNumber,date,clientName,terms,start,end}};
}

export type HeatMapDataset=ReturnType<typeof heatMapDataset>;

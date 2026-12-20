import {offerWindow,orderTime,programWithoutSchedule} from '@/lib/orders/order-time';
export {offerWindow,orderTime} from '@/lib/orders/order-time';
import {createHash} from 'node:crypto';
import {cellText,measurementValue} from '@/lib/broadcast/view';
import type {CellValue} from '@/lib/broadcast/workbook';
import {orderLineCharges} from '@/lib/orders/metrics';
import {weeklyAssignmentCounts,type SpotAssignments} from '@/lib/orders/spot-assignments';
import {placementLabel} from '@/lib/orders/placement-label';
import type {broadcastOrderResearch} from '@/lib/orders/sources';
import type {PriorBroadcastPlacement} from '@/lib/orders/verified-inputs';
import {priorPlacementMatcher} from '@/lib/orders/prior-broadcast';
import {validOrderDate,type OrderDocument,type OrderLine} from '@/lib/orders/store';

type Medium='TV'|'Radio';
type Research=Awaited<ReturnType<typeof broadcastOrderResearch>>;
type Sheets=Record<Medium,Research|null>;
type PriorRate={station:string;program:string;days:string;format:string;rate:number|null;quantity?:number;impressions?:number};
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
  feeBasisPoints:line.feeBasisPoints,inclusiveCapCents:line.inclusiveCapCents,
  ...(line.workbook&&{workbook:{weekly:line.workbook.weekly,approved:line.workbook.approved}}),
  plan:{genre,affiliation:network}};
}
function card(input:{id:string;medium:Medium;station:string;program:string;slot:string;window:ReturnType<typeof offerWindow>;
 rate:number|null;audience:number|null;quoted:number|null;status:string;genre:string;source:string;record:string;book:string;
 flight:string;quoteStart?:string;quoteEnd?:string;tieredQuote?:boolean;reason:string;fixed?:boolean;priorRate?:number|null;
 locator?:string;sourceName?:string;approvedRate?:number;scheduleWindow?:ReturnType<typeof orderTime>;
 format?:string;priorCpm?:number|null;researchRowId?:string;ratingDemo?:string;quotedSpotsPerWeek?:number;onPriorOrder?:boolean}){
 const {window,quoted,reason,...fields}=input;
 return {...fields,...window,quote:quoted,negotiated:input.approvedRate??(quoted!=null&&input.rate!=null&&input.rate<quoted?input.rate:null),
  negotiationTarget:input.approvedRate==null&&input.priorRate!=null&&input.rate!=null&&input.rate>input.priorRate?input.priorRate:null,
  cpm:input.audience&&input.rate!=null?input.rate*1000/input.audience:null,submitted:input.audience,
  basis:input.book||'Saved order or submitted quote',demo:'See source',coverage:null,mapping:'',ratingRefs:[],
  why:reason?[reason]:[],components:{audience:0,efficiency:0,price:0},shortlist:false};
}
const normalizedName=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const callSign=(value:string)=>value.trim().toUpperCase().match(/^([WK][A-Z]{2,4})(?:[- ](AM|FM))?\b/)?.slice(1).filter(Boolean).join('-');
const spotLength=(value:string)=>value.trim().match(/^:?(\d+)(?:\s*(?:s|sec(?:onds?)?|["”]))?$/i)?.[1];
function comparableRates(medium:Medium,lines:PriorRate[]){
 const title=(program:string)=>normalizedName(programWithoutSchedule(program));
 const rateKey=(station:string,format:string)=>{
  const call=callSign(station),length=spotLength(format);
  return call&&length?call+'|'+length:null;
 };
 const rates=new Map<string,{title:string;days:number[];start:number|null;end:number|null;rate:number;cpm:number|null}[]>();
 for(const line of lines){
  if(line.rate==null||line.rate<=0)continue;
  const key=rateKey(line.station,line.format),window=orderTime(line.days,line.program);
  if(!key||!window.days.length||window.start==null)continue;
  const candidates=rates.get(key)??[];
  const cpm=line.quantity&&line.impressions?line.rate*line.quantity*1000/line.impressions:null;
  candidates.push({...window,title:title(line.program),rate:line.rate,cpm});
  rates.set(key,candidates);
 }
 return (station:string,program:string,days:string,slot:string,format:string)=>{
  const key=rateKey(station,format),window=orderTime(days,slot,program);
  if(!key||!window.days.length||window.start==null)return null;
  const name=title(program);
  const matches=(rates.get(key)??[]).filter(prior=>{
   if(prior.start!==window.start)return false;
   const sameWindow=prior.end!=null&&prior.end===window.end;
   if(medium==='Radio')return sameWindow;
   if(prior.end!=null&&window.end!=null&&!sameWindow)return false;
   return (name&&prior.title===name)||(sameWindow&&(!name||!prior.title));
  });
  const relevant=matches.filter(prior=>prior.days.some(day=>window.days.includes(day)));
  const candidates=new Set(relevant.map(prior=>prior.rate));
  if(candidates.size!==1||!window.days.every(day=>matches.some(prior=>prior.days.includes(day))))return null;
  const cpms=new Set(relevant.map(prior=>prior.cpm));
  return {rate:[...candidates][0],cpm:cpms.size===1?[...cpms][0]:null};
 };
}

type DatasetOptions={
 market:string;marketId:string;orderId:string;campaign:string;revision:number;year:number;budget:number;
 sheets?:Sheets;unavailable?:Medium[];priorRates?:Partial<Record<Medium,PriorRate[]>>;
 includeResearch?:boolean;
 priorPlacements?:PriorBroadcastPlacement[];
};

export function heatMapDataset(doc:OrderDocument,options:DatasetOptions){
 const {market,marketId,orderId,campaign,revision,year,budget,sheets,unavailable}=options;
 const flight=dateRange(doc);
 const sources:Record<string,{name:string}>={saved:{name:'Saved market order'}};
 const columns={TV:[] as string[],Radio:[] as string[]};
 const records:{id:string;source:string;loc:string;market:string;med:Medium;kind:string;c:CellValue[];card:string|null}[]=[];
 const cards:ReturnType<typeof card>[]=[];
 const onPriorOrder=priorPlacementMatcher(options.priorPlacements??[]);
 const priorRate={TV:comparableRates('TV',options.priorRates?.TV??[]),Radio:comparableRates('Radio',options.priorRates?.Radio??[])};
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
    const prior=priorRate[medium](station,program,line?.days??'',slot,format);
    cards.push(card({id:id+':'+index,medium,station,program,slot,window,rate,quoted,audience,
      status:eligible?'Eligible':'Review',fixed:rate==null,
      source,record:id,sourceName,locator:row.source?.locator,book:text(value(medium==='TV'?'Book / service':'Period'))||text(value('Book')),
      genre:text(value('Genre')),flight:line?.start&&line.end?line.start+' – '+line.end:text(value(medium==='TV'?'Effective dates':'Quoted flight')),
      quoteStart:line?.start&&validOrderDate(line.start)?line.start:undefined,
      quoteEnd:line?.end&&validOrderDate(line.end)?line.end:undefined,
      tieredQuote:choices.length>1,
      priorRate:prior?.rate??null,priorCpm:prior?.cpm??null,
      onPriorOrder:!!prior||onPriorOrder(medium,station,program,line?.days??'',slot),format,researchRowId:row.id, ratingDemo:text(value('Audience definition'))||text(value('Audience')),quotedSpotsPerWeek:line?.spotsPerWeek??undefined,
      reason:eligible?'':'Confirm the quote, applicable dates, or ratings before buying.'}));
   }
   if(options.includeResearch)records.push({id,source,loc:row.source?.locator??'',market,med:medium,kind,c:row.cells,
    card:station&&choices.length?id+':0':null});
  }
 }
 const picks:Record<string,{row:number;station:string;program:string;rate:number|null;weekly:number[];spots:number;start:string;end:string;
  cost:number;impressions:number|null;pending:boolean;timing:string;assignments?:SpotAssignments;original:ReturnType<typeof printFields>}>={};
 const digital=[];
 for(const [index,line] of doc.lines.entries()){
  const detail=printFields(line,year);
  const charges=orderLineCharges(line);
  if(line.media==='Digital'){
   digital.push({...detail,cost:charges.due,fee:charges.fee});
   continue;
  }
  const id='saved:'+line.id;
  const medium=line.media;
  const slot=sourceFact(line,'Schedule')||sourceFact(line,'Daypart')||line.program;
  const audience=number(line.audience)??(line.quantity&&line.impressions!=null?number(line.impressions/line.quantity):null);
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
  records.push({id:researchKey,source:'saved',loc:'Revision '+revision,market,med:medium,kind:'Saved order',c,card:id});
  const prior=priorRate[medium](line.station,detail.program,line.days,slot,line.format);
  cards.unshift(card({id,medium,station:line.station,program:detail.program,slot,window,rate:line.rate,quoted:line.rateApproval?.originalRate??line.rate,approvedRate:line.rateApproval?.rate,audience,
   source:'saved',record:researchKey,scheduleWindow,book:sourceFact(line,'Book'),flight:[line.start,line.end].filter(Boolean).join(' – '),
   priorRate:prior?.rate??null,
   onPriorOrder:!!prior||onPriorOrder(medium,line.station,detail.program,line.days,slot),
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
  rows.filter(item=>item.status==='Eligible').sort((a,b)=>(b.audience??0)-(a.audience??0)).slice(0,15)
   .forEach(item=>{item.shortlist=true});
 }
 const source=createHash('sha256').update(JSON.stringify([campaign,orderId,revision,cards.map(item=>item.id),digital.map(item=>item.id)])).digest('hex').slice(0,16);
 const {number:orderNumber,date,clientName,terms,start,end}=doc;
 return {application:true,market,marketId,orderId,source,year,cards,budget,campaign:flight,digital,
  research:{records,sources,columns,unavailable:unavailable??[]},krista:{picks,revision},order:{number:orderNumber,date,clientName,terms,start,end}};
}

export type HeatMapDataset=ReturnType<typeof heatMapDataset>;

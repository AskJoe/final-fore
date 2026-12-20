import {createHash} from 'node:crypto';
import {cellText,measurementValue} from '@/lib/broadcast/view';
import type {CellValue} from '@/lib/broadcast/workbook';
import {orderLineCharges} from '@/lib/orders/metrics';
import {placementLabel} from '@/lib/orders/placement-label';
import type {broadcastOrderResearch} from '@/lib/orders/sources';
import {validOrderDate,type OrderDocument,type OrderLine} from '@/lib/orders/store';

type Medium='TV'|'Radio';
type Research=Awaited<ReturnType<typeof broadcastOrderResearch>>;
type Sheets=Record<Medium,Research|null>;
type PriorRate={station:string;program:string;days:string;format:string;rate:number|null};
const media=['TV','Radio'] as const;
const week=7*86400000;
const names=['m mo mon monday','t tu tue tues tuesday','w we wed wednesday','th thu thur thurs thursday','f fr fri friday','sa sat saturday','su sun sunday'];
const dayPattern='monday|tuesday|wednesday|thursday|friday|saturday|sunday|tues|thurs|thur|mon|tue|wed|thu|fri|sat|sun|mo|tu|we|th|fr|sa|su|m|t|w|f';
const dayName=new RegExp('^(?:'+dayPattern+')$', 'i');
const dayPrefix=new RegExp('^((?:'+dayPattern+')(?:\\s*[-/,]\\s*(?:'+dayPattern+'))*)\\b','i');
const dayIndex=(text:string)=>names.findIndex(days=>days.split(' ').includes(text.toLowerCase()));
const timeRange=/\b(\d{1,2})(?::(\d{2}))?\s*([apnm])?\s*-\s*(\d{1,2})(?::(\d{2}))?\s*([apnm])(?=\s|$|[^a-z])/i;
const clockTime=/\b(\d{1,2})(?::(\d{2}))?\s*([apnm])(?=\s|$|[^a-z])/i;
const cleanTime=(slot:string)=>slot.toLowerCase().replace(/([ap])\.?m\.?\b/g,'$1').replace(/noon/g,'12n')
 .replace(/12mid(?:night)?/g,'12m').replace(/[–—]/g,'-');
const clock=(h:string,m:string|undefined,period:string)=>(Number(h)%12+(period==='p'||period==='n'?12:0))*60+Number(m??0);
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
function parseDays(value:string){
 const text=value.toLowerCase().trim().replace(/[–—]/g,'-');
 if(/^(daily|every day)\b/.test(text))return [0,1,2,3,4,5,6];
 if(/^weekdays?\b/.test(text))return [0,1,2,3,4];
 if(/^weekends?\b/.test(text))return [5,6];
 const prefix=text.match(dayPrefix)?.[1];
 if(!prefix)return [];
 const parts=prefix.split(/[,/]/).flatMap(part=>{
  const [start,end]=part.trim().split(/\s*-\s*/);
  if(!dayName.test(start)||end&&!dayName.test(end))return [];
  const first=dayIndex(start),last=end?dayIndex(end):first;
  return Array.from({length:(last-first+7)%7+1},(_,index)=>(first+index)%7);
 });
 return [...new Set(parts)].sort((a,b)=>a-b);
}
export function offerWindow(days:string,...slots:string[]){
 const cleaned=slots.map(cleanTime);
 const recurring=parseDays(days);
 const match=cleaned.map(slot=>slot.match(timeRange)).find(Boolean);
 const selectedDays=recurring.length?recurring:cleaned.map(parseDays).find(days=>days.length)??[];
 if(!match||!selectedDays.length)return {days:[],start:0,end:0,rotation:false};
 const [,startHour,startMinute,meridiem,endHour,endMinute,endMeridiem]=match;
 if(+startHour<1||+startHour>12||+endHour<1||+endHour>12||Number(startMinute)>59||Number(endMinute)>59)
  return {days:[],start:0,end:0,rotation:false};
 const stop=clock(endHour,endMinute,endMeridiem);
 let start=clock(startHour,startMinute,meridiem||endMeridiem);
 if(!meridiem&&start>stop)start=(start+720)%1440;
 const end=stop<=start?stop+1440:stop;
 if(end-start>=1440)return {days:[],start:0,end:0,rotation:false};
 return {days:selectedDays,start,end,rotation:end>1440||cleaned.some(slot=>/\bros\b/i.test(slot))};
}
export function orderTime(days:string,...slots:string[]){
 const window=offerWindow(days,...slots);
 if(window.days.length)return {days:window.days,start:window.start,end:window.end};
 const cleaned=slots.map(cleanTime);
 const selectedDays=parseDays(days);
 const runDays=selectedDays.length?selectedDays:cleaned.map(parseDays).find(value=>value.length)??[];
 for(const slot of cleaned){
  if(slot.match(timeRange)||/\bros\b/.test(slot))continue;
  const match=slot.match(clockTime);
  if(match&&+match[1]>=1&&+match[1]<=12&&Number(match[2]??0)<60)
   return {days:runDays,start:clock(match[1],match[2],match[3]),end:null};
 }
 return {days:runDays,start:null,end:null};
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
  audience:line.audience,weeks:line.weeks,spotsPerWeek:line.spotsPerWeek,
  feeBasisPoints:line.feeBasisPoints,inclusiveCapCents:line.inclusiveCapCents,
  ...(line.workbook&&{workbook:{weekly:line.workbook.weekly,approved:line.workbook.approved}}),
  plan:{genre,affiliation:network}};
}
function card(input:{id:string;medium:Medium;station:string;program:string;slot:string;window:ReturnType<typeof offerWindow>;
 rate:number|null;audience:number|null;quoted:number|null;status:string;genre:string;source:string;record:string;book:string;
 flight:string;quoteStart?:string;quoteEnd?:string;tieredQuote?:boolean;reason:string;fixed?:boolean;priorRate?:number|null;
 locator?:string;sourceName?:string;scheduleWindow?:ReturnType<typeof orderTime>}){
 const {window,quoted,reason,...fields}=input;
 return {...fields,...window,quote:quoted,negotiated:quoted!=null&&input.rate!=null&&input.rate<quoted?input.rate:null,
  negotiationTarget:input.priorRate!=null&&input.rate!=null&&input.rate>input.priorRate?input.priorRate:null,
  cpm:input.audience&&input.rate!=null?input.rate*1000/input.audience:null,submitted:input.audience,
  basis:input.book||'Saved order or submitted quote',demo:'See source',coverage:null,mapping:'',ratingRefs:[],
  why:reason?[reason]:[],components:{audience:0,efficiency:0,price:0},shortlist:false};
}
const normalizedName=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const callSign=(value:string)=>value.trim().toUpperCase().match(/^([WK][A-Z]{2,4})(?:[- ](AM|FM))?\b/)?.slice(1).filter(Boolean).join('-');
const spotLength=(value:string)=>value.trim().match(/^:?(\d+)(?:\s*(?:s|sec(?:onds?)?|["”]))?$/i)?.[1];
function comparableRates(medium:Medium,lines:PriorRate[]){
 const title=(program:string)=>normalizedName(cleanTime(program).replace(dayPrefix,'').replace(timeRange,'').replace(clockTime,''));
 const rateKey=(station:string,format:string)=>{
  const call=callSign(station),length=spotLength(format);
  return call&&length?call+'|'+length:null;
 };
 const rates=new Map<string,{title:string;days:number[];start:number|null;end:number|null;rate:number}[]>();
 for(const line of lines){
  if(line.rate==null||line.rate<=0)continue;
  const key=rateKey(line.station,line.format),window=orderTime(line.days,line.program);
  if(!key||!window.days.length||window.start==null)continue;
  const candidates=rates.get(key)??[];
  candidates.push({...window,title:title(line.program),rate:line.rate});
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
  const candidates=new Set(matches.filter(prior=>prior.days.some(day=>window.days.includes(day))).map(prior=>prior.rate));
  if(candidates.size!==1||!window.days.every(day=>matches.some(prior=>prior.days.includes(day))))return null;
  return [...candidates][0];
 };
}

type DatasetOptions={
 market:string;marketId:string;orderId:string;campaign:string;revision:number;year:number;budget:number;
 sheets?:Sheets;unavailable?:Medium[];priorRates?:Partial<Record<Medium,PriorRate[]>>;
 includeResearch?:boolean;
};

export function heatMapDataset(doc:OrderDocument,options:DatasetOptions){
 const {market,marketId,orderId,campaign,revision,year,budget,sheets,unavailable}=options;
 const flight=dateRange(doc);
 const sources:Record<string,{name:string}>={saved:{name:'Saved market order'}};
 const columns={TV:[] as string[],Radio:[] as string[]};
 const records:{id:string;source:string;loc:string;market:string;med:Medium;kind:string;c:CellValue[];card:string|null}[]=[];
 const cards:ReturnType<typeof card>[]=[];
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
    cards.push(card({id:id+':'+index,medium,station,program,slot,window,rate,quoted,audience,
      status:eligible?'Eligible':'Review',fixed:rate==null,
      source,record:id,sourceName,locator:row.source?.locator,book:text(value(medium==='TV'?'Book':'Period')),
      genre:text(value('Genre')),flight:line?.start&&line.end?line.start+' – '+line.end:text(value(medium==='TV'?'Effective dates':'Quoted flight')),
      quoteStart:line?.start&&validOrderDate(line.start)?line.start:undefined,
      quoteEnd:line?.end&&validOrderDate(line.end)?line.end:undefined,
      tieredQuote:choices.length>1,
      priorRate:priorRate[medium](station,program,line?.days??'',slot,line?.format||text(value('Spot (sec)'))),
      reason:eligible?'':'Confirm the quote, applicable dates, or ratings before buying.'}));
   }
   if(options.includeResearch)records.push({id,source,loc:row.source?.locator??'',market,med:medium,kind,c:row.cells,
    card:station&&choices.length?id+':0':null});
  }
 }
 const picks:Record<string,{row:number;station:string;program:string;rate:number|null;weekly:number[];spots:number;start:string;end:string;
  cost:number;impressions:number|null;pending:boolean;timing:string;original:ReturnType<typeof printFields>}>={};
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
  const explicit=line.workbook?.weekly.trim();
  const weekly=explicit&&/^\d+( +\d+)*$/.test(explicit)?explicit.split(/ +/).map(Number):
   line.weeks&&line.weeks<=53&&line.spotsPerWeek?Array<number>(line.weeks).fill(line.spotsPerWeek):[];
  const range=1+Math.floor((Date.parse(end)-Date.parse(start))/week);
  const dated=weekly.length===range&&weekly.reduce((sum,n)=>sum+n,0)===spots;
  const pending=spots>0&&!dated;
  picks[id]={row:index,station:line.station,program:detail.program,rate:line.rate,spots,start,end,weekly,
   cost:charges.due??0,impressions:line.impressions,pending,timing:pending?'Weeks need assignment':'',original:detail};
  columns[medium]=columns[medium].length?columns[medium]:['Station','Program','Schedule','Spot rate','Audience count'];
  const researchKey='saved:'+medium+':'+line.id;
  const c=columns[medium].map(label=>label==='Station'?line.station:label==='Program'?detail.program:
   label==='Schedule'||label==='Daypart'?slot:label==='Spot rate'&&line.rate!=null?{value:line.rate/100,unit:'USD',locator:'',raw:String(line.rate/100)}:
   label==='Audience count'||label==='AQH (people)'?audience:null);
  records.push({id:researchKey,source:'saved',loc:'Revision '+revision,market,med:medium,kind:'Saved order',c,card:id});
  cards.unshift(card({id,medium,station:line.station,program:detail.program,slot,window,rate:line.rate,quoted:line.rate,audience,
   source:'saved',record:researchKey,scheduleWindow,book:sourceFact(line,'Book'),flight:[line.start,line.end].filter(Boolean).join(' – '),
   priorRate:priorRate[medium](line.station,detail.program,line.days,slot,line.format),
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

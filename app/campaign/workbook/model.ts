import {scaleImpressions,type ImpressionBasis} from '@/lib/orders/broadcast-delivery';
import {splitInclusiveBudget} from '@/lib/orders/metrics';

type Cell={formattedValue?:string,effectiveValue?:{numberValue?:number},userEnteredValue?:{formulaValue?:string},hyperlink?:string,note?:string};
type Row=Record<string,Cell>;
export type Placement={group:string;vendor:string;placement:string;start:string;end:string;days:string;format:string;terms:string;
 rate:number;weeks:string;audience:number;amount:number;net:boolean;cpm:number};
export type Edit={notes?:string;weeks?:string;rate?:number;amount?:number;removed?:boolean;copy?:string;added?:Placement};
export type Edits=Record<string,Edit>;
export type Sheet={campaign_id:string;market_id:string;sheet_id:number;order_id:string;title:string;region:string;cells:Record<string,Row>;edits:Edits;revision:number};
export const money=(c:number)=> (c/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
export const media=['TV','Radio','Digital'];
const cents=(v?:number)=>Math.round((v??0)*100);
export function model(s:Sheet){
 const rows=s.cells, header=rows[6];
 const idx=Number(header.D.userEnteredValue?.formulaValue?.match(/D(\d+)/)?.[1]);
 const budget=cents(rows[idx].D.effectiveValue?.numberValue);
 const reserve=cents(rows[idx].I?.effectiveValue?.numberValue);
 const available=cents(header.D.effectiveValue?.numberValue);
 const lines=[];
 const totals:Record<string,{netOnly:boolean;imps:string;cpm:string;spots:string;vs:string}>={};
 let group='TV';
 for(const [id,row] of Object.entries(rows)){
  if(+id<=10)continue;
  const txt=(k:string)=>row[k]?.formattedValue??'';
  const num=(k:string)=>row[k]?.effectiveValue?.numberValue;
  const final=txt('B').startsWith('TOTAL ORDER');
  if(final||/^(TV total|Radio total|Digital total)/i.test(txt('B'))){
   totals[final?'Order':group]={netOnly:!!row.E?.userEnteredValue?.formulaValue?.includes('SUMIF'),imps:txt('K'),cpm:txt('P'),spots:txt('I'),vs:txt('Q')};
   if(final)break;
   continue;
  }
  if(txt('B').startsWith('BROADCAST RADIO'))group='Radio';
  if(txt('B').startsWith('DIGITAL'))group='Digital';
  if(!txt('C')||!num('G'))continue;
  const rate=cents(num('J')), spots=num('I')??0, amount=cents(num('G')),schedule=txt('H');
  const simple=group!=='Digital'&&rate>0&&spots*rate===amount&&!schedule.includes('$');
  const flat=schedule.match(/^(\d+)\/week\s*×\s*(\d+)/);
  const weeks=flat&&+flat[2]<=52?Array(+flat[2]).fill(+flat[1]):/^\d+(?:\s*[+/]\s*\d+)+(?:\s*=\s*\d+)?$/.test(schedule)?schedule.split('=')[0].split(/[+/]/).map(Number):[];
  const net=cents(num('E')),gross=cents(num('D')),fee=cents(num('F'));
  const price=group==='Digital'&&(gross===amount&&net===Math.round(gross*85/100)||!gross&&net===Math.round(amount*100/115)&&fee+net===amount);
  const formula=row.K?.userEnteredValue?.formulaValue??'';
  const fixed=formula.match(/1000\/([\d.]+)/)?.[1];
  const fixedCPM=fixed?Number(fixed):/1000\/P\d+/.test(formula)?num('P'):undefined;
  lines.push({id,group,vendor:txt('B'),placement:txt('C'),gross,net,fee,amount,rate,spots,schedule,simple,price,
    weeks:simple&&weeks.reduce((a,b)=>a+b,0)===spots?weeks.join(' '):'',imps:num('K'),impsLabel:txt('K'),days:txt('L'),start:txt('M'),end:txt('N'),terms:txt('O'),
    link:row.O?.hyperlink?.startsWith('https://')?row.O.hyperlink.replace('https://my.finalforemedia.com/api/research/files/download?', '/api/research/files/download?'):undefined,cpm:txt('P'),vs:txt('Q'),target:txt('R'),notes:txt('S'),fixedCPM});
 }
 const placed=lines.reduce((sum,l)=>sum+l.amount,0);
 if(!lines.length||placed!==cents(header.B.effectiveValue?.numberValue)||budget-reserve!==available)throw Error('Check order totals for '+s.title);
 return {id:s.market_id,title:s.title,region:s.region,order:s.order_id,revision:s.revision,edits:s.edits,lines,budget,reserve,available,totals,summary:rows[8]?.B?.formattedValue,flight:rows[3].B.formattedValue?.split('/')[2]?.trim()};
}
export type Market=ReturnType<typeof model>&{unified?:boolean;sharedWith?:string};
export type Line=Market['lines'][number]&{feeBasis?:'client-budget';impressionBasis?:ImpressionBasis};
export function project(l:Line,e:Edit={}){
 const weeks=e.weeks?.trim().split(/\s+/).map(Number);
 const spots=weeks?weeks.reduce((n,v)=>n+v,0):l.spots;
 const rate=e.rate??l.rate;
 const amount=l.simple?spots*rate:e.amount??l.amount;
 const changed=amount!==l.amount||spots!==l.spots||rate!==l.rate;
 const gross=l.gross?amount:0;
 const split=changed&&!gross&&l.group==='Digital'&&l.price?splitInclusiveBudget(amount,1500,l.feeBasis):null;
 const net=split?.base??(changed?Math.round(gross*85/100):l.net);
 const fee=split?.fee??(gross?0:l.fee);
 const imps=!changed?l.imps:l.simple&&l.impressionBasis?scaleImpressions(l.impressionBasis,spots)??undefined:l.simple&&l.imps?Math.round(l.imps*spots/l.spots):
   l.fixedCPM?Math.round((gross||net)*10/l.fixedCPM):undefined;
 const cpm=imps?(gross||net)*10/imps:0;
 const prior=l.vs.match(/^(Higher|Lower|Same)\s*·\s*\$([\d.]+)$/);
 const vs=prior&&cpm?((Math.round(cpm*100)===cents(+prior[2]))?'Same':cpm>+prior[2]?'Higher':'Lower')+' · $'+prior[2]:'';
 return {...l,amount,gross,net,fee,rate,spots,imps,changed,schedule:weeks?weeks.join(' + ')+' = '+spots:l.schedule,
   notes:e.notes??l.notes,cpm:changed?(cpm?money(cents(cpm)):'Pending'):l.cpm,vs:changed?vs:l.vs,
   target:changed&&spots!==l.spots&&imps!==l.imps!*spots/l.spots?'':l.target};
}
const weekly=/^\d{1,3}( \d{1,3})*$/;
const positive=(n:number)=>Number.isSafeInteger(n)&&n>0&&n<=100000000;
function date(s:string){return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s}
const dayNames=['M','Tu','W','Th','F','Sa','Su'];
const aliases=['m mo mon monday','tu tue tues tuesday','w we wed wednesday','th thu thur thurs thursday','f fr fri friday','sa sat saturday','su sun sunday'];
function dayIndex(name:string){
 return aliases.findIndex(group=>group.split(' ').includes(name.toLowerCase()));
}
export function flightDays(start:string,end:string,source=''){
 if(!date(start)||!date(end)||end<start)return '';
 const first=(new Date(start).getUTCDay()+6)%7;
 const length=Math.min(7,1+(Date.parse(end)-Date.parse(start))/86400000);
 const flight=Array.from({length},(_,i)=>(first+i)%7);
 const restriction=source.trim();
 const match=restriction.match(/^([a-z]+)(?:\s*[-–]\s*([a-z]+))?((?:[ /]+\d.*)?)$/i);
 let suffix='';
 let days=flight;
 if(restriction){
  // Leave unfamiliar station notation intact rather than widening the buy.
  if(!match)return restriction;
  const a=dayIndex(match[1]),b=dayIndex(match[2]||match[1]);
  if(a<0||b<0)return restriction;
  const allowed=Array.from({length:(b-a+7)%7+1},(_,i)=>(a+i)%7);
  days=allowed.filter(d=>flight.includes(d));
  if(!days.length)return '';
  if(days.length===allowed.length)return restriction;
  suffix=match[3];
 }
 if(days.length===7)return 'M-Su';
 const labels=days.map(d=>dayNames[d]);
 if(days.length===1)return labels[0]+suffix;
 return (days.every((d,i)=>d===(days[0]+i)%7)?labels[0]+'-'+labels.at(-1):labels.join(', '))+suffix;
}
export function placementValid(p:Placement){
 if(!p||!media.includes(p.group)||![p.vendor,p.placement,p.terms,p.days,p.format,p.weeks].every(s=>typeof s==='string'&&s.length<=500)||
 !p.vendor.trim()||!p.placement.trim()||!date(p.start)||!date(p.end)||p.start>p.end||typeof p.net!=='boolean')return false;
 if(p.group==='Digital')return positive(p.amount)&&Number.isFinite(p.cpm)&&p.cpm>=0&&p.cpm<=100000&&(p.cpm===0||p.cpm>=0.01);
 return !p.net&&positive(p.rate)&&weekly.test(p.weeks)&&p.weeks.split(' ').some(Number)&&p.weeks.split(' ').length<=53&&
 (p.weeks.split(' ').length-1)*604800000<=Date.parse(p.end)-Date.parse(p.start)&&(p.audience===0||positive(p.audience));
}
export function newLine(id:string,p:Placement):Line{
 const digital=p.group==='Digital',spots=digital?0:p.weeks.split(' ').reduce((a,b)=>a+Number(b),0);
 const amount=digital?p.amount:spots*p.rate,gross=p.net?0:amount;
 const split=p.net?splitInclusiveBudget(amount,1500):null;
 const net=split?.base??Math.round(amount*85/100);
 const imps=digital?(p.cpm?Math.round((gross||net)*10/p.cpm):undefined):p.audience?spots*p.audience:undefined;
 return {id,group:p.group,vendor:p.vendor,placement:p.placement,gross,net,fee:split?.fee??0,amount,
 rate:digital?0:p.rate,spots,schedule:digital?p.format:p.weeks.split(' ').join(' + ')+' = '+spots,
 weeks:digital?'':p.weeks,simple:!digital,price:digital,imps,impsLabel:'Pending',days:p.days,start:p.start,end:p.end,terms:p.terms,
 link:undefined,cpm:imps?money(Math.round((gross||net)*1000/imps)):'Pending',vs:'',target:'',notes:'',fixedCPM:digital&&p.cpm?p.cpm:undefined};
}
export function linesFor(m:Market,edits:Edits){
 const rows=m.lines.filter(l=>!edits[l.id]?.removed).map(l=>project(l,edits[l.id]));
 for(const [id,e] of Object.entries(edits)){
  if(e.removed||(!e.copy&&!e.added))continue;
  const base=e.added?newLine(id,e.added):m.lines.find(l=>l.id===e.copy);
  if(base)rows.push(project({...base,id},e));
 }
 return rows;
}
export function duplicate(id:string,edits:Edits):Edit{
 const e=edits[id]??{};
 return e.added?{...e}:{...e,copy:e.copy??id};
}
export function validate(m:Market,edits:Edits){
 if(!edits||typeof edits!=='object'||Array.isArray(edits))return false;
 return Object.entries(edits).every(([id,e])=>{
  if(!e||typeof e!=='object'||Array.isArray(e))return false;
  if(e.added&&(!placementValid(e.added)||e.copy))return false;
  if((e.copy||e.added)&&!/^new-[a-f0-9-]{36}$/.test(id))return false;
  const line=e.added?newLine(id,e.added):m.lines.find(l=>l.id===(e.copy??id));
  if(!line)return false;
  return Object.entries(e).every(([key,value])=>{
   if(key==='removed')return value===true;
   if(key==='added')return !!e.added;
   if(key==='copy')return !!e.copy&&typeof value==='string';
   if(key==='notes')return typeof value==='string'&&value.length<=5000;
   if(key==='weeks')return !!line.weeks&&typeof value==='string'&&/^\d{1,3}( \d{1,3})*$/.test(value)&&value.split(' ').length===line.weeks.split(' ').length&&value.split(' ').some(Number);
   return typeof value==='number'&&Number.isSafeInteger(value)&&value>0&&value<=100000000&&(key==='rate'?line.simple:key==='amount'&&line.price);
  });
 });
}

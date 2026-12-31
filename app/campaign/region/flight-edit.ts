import {validOrderDate} from '../../../lib/orders/dates';
import {orderTime} from '../../../lib/orders/order-time';

type Flight={start:string;end:string};
type Period={quoteStart?:string|null;quoteEnd?:string|null;tieredQuote?:boolean};
const plus=(date:string,n:number)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10);
const monday=(date:string)=>plus(date,-((new Date(date).getUTCDay()+6)%7));

// The saved spot dates and the rep's availability are defaults, not rate periods.
export function pricePeriod(facts?:readonly {label:string;value:unknown}[]):Period|undefined{
 const field=(name:string)=>facts?.find(f=>f.label==='Selected period '+name)?.value;
 const start=field('start'),end=field('end');
 if(start===undefined&&end===undefined)return;
 return {tieredQuote:true,quoteStart:String(start??''),quoteEnd:String(end??'')};
}
export function flightError(flight:Flight,period?:Period){
 const {start,end}=flight;
 if(!validOrderDate(start)||!validOrderDate(end)||start>end)return 'Enter a start date and an end date on or after it.';
 if(Date.parse(end)-Date.parse(monday(start))>=53*7*86400000)return 'Use up to 53 calendar weeks per placement.';
 if(period?.tieredQuote){
  const {quoteStart:a,quoteEnd:b}=period;
  if(!a||!b||!validOrderDate(a)||!validOrderDate(b))return 'This pricing tier needs valid dates.';
  if(start<a||end>b)return 'This rate applies from '+a+' through '+b+'. Use a separate line for another pricing tier.';
 }
 return '';
}

export function flightSlots(flight:Flight,days:string,program:string){
 if(flightError(flight))return [];
 const runs=orderTime(days,program).days;
 const slots:string[]=[];
 for(let week=monday(flight.start);Date.parse(week)<=Date.parse(flight.end);week=plus(week,7)){
  if(runs.some(d=>plus(week,d)>=flight.start&&plus(week,d)<=flight.end))slots.push(week);
 }
 return slots;
}

// Extend from the buyer's start, including only weeks with an eligible run day.
export function endForWeeks(start:string,n:number,days:string,program:string,period?:Period){
 if(!validOrderDate(start)||!Number.isInteger(n)||n<1||n>53)return '';
 const first=monday(start);
 const skip=flightSlots({start,end:plus(first,6)},days,program).length?0:1;
 const end=plus(first,(n+skip)*7-1);
 return period?.tieredQuote&&period.quoteEnd&&end>period.quoteEnd?period.quoteEnd:end;
}

export function planFlight(flight:Flight,n:number,days:string,program:string,
 previous:Record<string,number>,count:number,period?:Period){
 const error=flightError(flight,period);
 if(error)return {error};
 const eligible=flightSlots(flight,days,program);
 if(!Number.isInteger(n)||n<1||n>eligible.length)
  return {error:'These dates include '+eligible.length+' weeks with a run day. Adjust the dates or weekly count.'};
 const old=Object.keys(previous).filter(k=>previous[k]>0).sort();
 const keep=eligible.filter(k=>previous[k]>0);
 const dates=[...keep,...eligible.filter(k=>!previous[k])].slice(0,n).sort();
 const flat=old.length&&old.every(k=>previous[k]===previous[old[0]])?previous[old[0]]:0;
 const total=flat?n*flat:Math.max(n,count);
 const weekly:Record<string,number>={};
 const remaining=old.filter(k=>!dates.includes(k)).map(k=>previous[k]);
 dates.forEach((date,i)=>{
  weekly[date]=old.length===n?previous[date]??remaining.shift()!:
   Math.round((i+1)*total/n)-Math.round(i*total/n);
 });
 return {weekly,total:Object.values(weekly).reduce((s,v)=>s+v,0)};
}

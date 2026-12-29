import {check} from '../../../lib/domain/types';
import {quoteScheduleWindow} from '../../../lib/orders/quote-flight';

export type RangeSource={
 key:string;rangeToken?:string;medium:'TV'|'Radio';station:string;program:string;format?:string;
 quoteStart?:string;quoteEnd?:string;rate:number|null;invalidQuoteDates?:boolean;tieredQuote?:boolean;publishedRate?:boolean;
 researchRowId?:string;days:number[];start:number;end:number;slot:string;ratingDemo?:string;
 quotedImpressionsPerSpot?:number|null;sourceName?:string;locator?:string;rep?:string;firm?:string;
};
type Flight={start:string;end:string};
const dayLabels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export const rangeClock=(minute:number)=>{
 const hour=Math.floor(minute/60)%24;
 return (hour%12||12)+':'+String(minute%60).padStart(2,'0')+(hour<12?' AM':' PM');
};
const norm=(s?:string)=>s?.trim().toUpperCase().replace(/\s+/g,' ')||'';
export function rangeEligible(c:RangeSource){
 return !!(c.researchRowId&&c.station&&c.days.length&&c.end>c.start&&c.publishedRate!==false&&
  (c.tieredQuote===false||c.quoteStart&&c.quoteEnd&&!c.invalidQuoteDates)&&
  c.rate&&c.rate>0&&c.quotedImpressionsPerSpot&&c.quotedImpressionsPerSpot>0);
}
export function compatibleSources(a:RangeSource,b:RangeSource){
 return rangeEligible(a)&&rangeEligible(b)&&a.medium===b.medium&&norm(a.station)===norm(b.station)&&
  a.days.join()===b.days.join()&&norm(a.format)===norm(b.format)&&norm(a.ratingDemo)===norm(b.ratingDemo)&&
  (a.tieredQuote===false||b.tieredQuote===false||a.quoteStart!<=b.quoteEnd!&&b.quoteStart!<=a.quoteEnd!);
}
export function summarizeRange(cards:RangeSource[],flight:Flight){
 check(cards.length>=2,'Choose at least two programs.');
 const sources=[...cards].sort((a,b)=>a.start-b.start);
 const first=sources[0],last=sources[sources.length-1];
 check(sources.every(s=>compatibleSources(first,s)),'Use the same station, medium, run days, audience and spot length.');
 check(last.end-first.start<1440,'Use a time range shorter than one day.');
 const {start,end}=sources.reduce<Flight>((window,card)=>
  quoteScheduleWindow(window,{...card,tieredQuote:card.tieredQuote!==false}),flight);
 check(start<=end,'These programs have no shared flight dates.');
 const gaps:string[]=[];
 for(let i=1;i<sources.length;i++){
  const prev=sources[i-1],next=sources[i];
  check(next.start>=prev.end,'These listings overlap. Choose only one source for each time slot.');
  if(next.start>prev.end)gaps.push(rangeClock(prev.end)+'–'+rangeClock(next.start));
 }
 const average=Math.round(sources.reduce((sum,c)=>sum+c.quotedImpressionsPerSpot!,0)/sources.length);
 const run=first.days.join()==='0,1,2,3,4'?'M-F':first.days.map(d=>dayLabels[d]).join('/');
 const title=first.days.length===1?dayNames[first.days[0]]+' ':'';
 const program=title+(sources.every(s=>/\bnews\b/i.test(s.program))?'News ':'')+'Rotation';
 const days=run+' '+rangeClock(first.start)+'–'+rangeClock(last.end);
 return {average,gaps,start,end,program,days,station:first.station,media:first.medium,format:first.format||'',sources};
}

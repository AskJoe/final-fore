import {broadcastCallsign} from './broadcast-radio-evidence';
import {midRadioRotation,savedRadioSplit} from './client-radio';
import {validOrderDate} from './dates';
import {isLiveEvent} from './live-event';
import {orderTime} from './order-time';
import type {OrderDocument, OrderLine} from './store';

type Flight = Pick<OrderDocument,'start'|'end'>;
type Window = {start:number; end:number};
type Demand = {count:number; windows:Window[]; label:string; dayOnly?:boolean};
const dayMs=86_400_000;
const dayIndex=(date:string)=> (new Date(date).getUTCDay()+6)%7;
const plus=(date:string,n:number)=>new Date(Date.parse(date)+n*dayMs).toISOString().slice(0,10);
const monday=(date:string)=>plus(date,-dayIndex(date));
const gap=60;

// A title and its schedule can spell out the same window in different ways.
export function distinctRanges(value:string){
  const matches=value.match(/\b\d{1,2}(?::\d{2})?\s*(?:[ap](?:\.?m\.?)?)?\s*[-–—]\s*\d{1,2}(?::\d{2})?\s*(?:[ap](?:\.?m\.?)?)?/gi)??[];
  if(matches.length<2)return false;
  const times=matches.map(range=>orderTime('M',range.replace(/\./g,'')));
  return times.some(t=>t.start==null||t.end==null||t.start!==times[0].start||t.end!==times[0].end);
}

// A window is half open. For any given ordering the earliest legal start for
// each spot leaves the most options for the rest. Search the distinct orders,
// remembering the earliest time reached for each remaining set of spots.
// A search limit means manual review, never a scheduling rejection.
function fits(demands:Demand[]):boolean|undefined {
  const total=demands.reduce((n,r)=>n+r.count,0);
  if(total>7*24)return false;
  // Multiple rates and bonus spots may use exactly the same inventory.
  const merged=new Map<string,Demand>();
  for(const row of demands){
    const key=JSON.stringify([row.dayOnly,row.windows]);
    const previous=merged.get(key);
    if(previous)previous.count+=row.count;
    else merged.set(key,{...row});
  }
  const rows=[...merged.values()];
  if(rows.length>30)return;
  const remaining=rows.map(r=>r.count);
  const seen=new Map<string,number>();
  function place(time:number,left:number):boolean|undefined {
    if(!left)return true;
    if(seen.size>5000)return;
    const key=remaining.join(',');
    if((seen.get(key)??Infinity)<=time)return false;
    seen.set(key,time);
    const options:{index:number; start:number; end:number}[]=[];
    for(let i=0;i<rows.length;i++){
      if(!remaining[i])continue;
      const windows=rows[i].windows;
      const next=windows.find(w=>w.end>time);
      if(!next)return false;
      options.push({index:i,start:Math.max(time,next.start),end:next.end});
    }
    options.sort((a,b)=>a.end-b.end||a.start-b.start);
    for(const {index,start} of options){
      remaining[index]--;
      // A start-only row reserves a whole date. Its one possible solver start
      // is midnight, so it cannot share that date with an earlier or later row.
      const possible=place(start+(rows[index].dayOnly?1440:gap),left-1);
      remaining[index]++;
      if(possible!==false)return possible;
    }
    return false;
  }
  return place(0,total);
}

function assignments(line:OrderLine,start:string,end:string){
  if(line.spotAssignments)return line.spotAssignments;
  const first=monday(start);
  const span=1+Math.floor((Date.parse(end)-Date.parse(first))/(7*dayMs));
  if(span<1||span>53)return;
  const raw=line.workbook?.weekly?.trim();
  const counts=raw && /^\d+(?:\s+\d+)*$/.test(raw)?raw.split(/\s+/).map(Number):
    !raw && line.spotsPerWeek && (line.weeks===span||line.quantity===span*line.spotsPerWeek)
      ?Array<number>(span).fill(line.spotsPerWeek)
      :!raw && span===1 && line.quantity?[line.quantity]:[];
  if(!counts.length||counts.length>span||line.quantity!=null&&counts.reduce((a,b)=>a+b,0)!==line.quantity)return;
  const weekly:Record<string,number>={};
  counts.forEach((n,i)=>{if(n)weekly[plus(first,7*i)]=n;});
  return {weekly,dated:{} as Record<string,number>,pending:0};
}

/** Internal buyer review. Never infer missing times or edit an approved schedule. */
export function airingReview(doc:Flight & Pick<OrderDocument,'lines'>):{errors:string[];notes:string[]} {
  const errors=new Set<string>(),notes=new Set<string>();
  const groups=new Map<string,{station:string;week:string;rows:Demand[]}>();
  for(const line of doc.lines){
    if(line.media==='Digital'||!line.station.trim()||line.quantity===0||isLiveEvent(line.program))continue;
    const label=line.station+' · '+line.program;
    const start=line.start||doc.start,end=line.end||doc.end;
    const schedule=line.source?.facts?.find(f=>/^(schedule|daypart)$/i.test(f.label))?.value;
    const slots=[line.days,line.program,typeof schedule==='string'?schedule:''];
    const time=orderTime(line.days,...slots.map(s=>s.replace(/(\d\s*[ap])\.?m\./gi,'$1m')));
    const split=slots.some(distinctRanges);
    const dayOnly=line.media==='TV'&&time.start!=null&&time.end==null;
    if(!validOrderDate(start)||!validOrderDate(end)||start>end||!time.days.length||
       time.start==null||(!dayOnly&&time.end==null)||(time.end??0)>1440||split||line.program.includes('\n')){
      if((line.quantity??0)>1)notes.add(label+' — check separation against the individual airing windows.');
      continue;
    }
    // A start alone can establish separate days, never the duration of a show.
    const from=time.start,to=time.end??from;
    const station=broadcastCallsign(line.station)||line.station.trim().toUpperCase();
    const spots=assignments(line,start,end);
    const perDay=dayOnly?1:Math.ceil((to-from)/gap);
    if(!spots){
      if(dayOnly){
        if((line.quantity??0)>1)notes.add(label+' — confirm active weeks and end time to check separation.');
        continue;
      }
      // A sparse schedule may omit which weeks air. Use only a provable upper bound.
      const span=1+(Date.parse(end)-Date.parse(start))/dayMs;
      const dates=time.days.reduce((n,day)=>n+Math.max(0,Math.ceil((span-(day-dayIndex(start)+7)%7)/7)),0);
      if(line.spotsPerWeek && line.spotsPerWeek>perDay*time.days.length)
        errors.add(label+' — '+line.spotsPerWeek+' spots per week cannot fit with 1 hour separation.');
      else if(dates>0&&line.quantity!=null&&line.quantity>dates*perDay)
        errors.add(label+' — '+line.quantity+' spots exceed the '+dates*perDay+' possible across this flight with 1 hour separation.');
      else if((line.quantity??0)>1)notes.add(label+' — check separation when flight weeks are assigned.');
      continue;
    }
    if(spots.pending)notes.add(label+' — '+spots.pending+' spots still need dates or weeks.');
    const add=(week:string,days:number[],count:number)=>{
      if(!count)return;
      const windows=days.filter(day=>{
        const date=plus(week,day);
        return date>=start&&date<=end;
      }).map(day=>({start:day*1440+from,end:day*1440+to}));
      if(!windows.length){
        notes.add(label+' — check the run days and flight for the week of '+week+'.');
        return;
      }
      if(!dayOnly&&count>perDay*windows.length){
        errors.add(label+' — '+count+' spots in the week of '+week+' exceed the '+(perDay*windows.length)+' possible with 1 hour separation.');
        return;
      }
      const key=JSON.stringify([line.marketId,line.media,station,week]);
      const group=groups.get(key)??{station,week,rows:[]};
      group.rows.push({windows,count,label,dayOnly});
      groups.set(key,group);
    };
    for(const [date,count] of Object.entries(spots.dated)){
      add(monday(date),[dayIndex(date)],count);
    }
    const rotation=line.media==='Radio'&&!Object.keys(spots.dated).length?savedRadioSplit(line):undefined;
    const printedDays=rotation?.balanced&&midRadioRotation({...line,radioSplit:rotation},
      Number(start.slice(0,4)),time.days,['M','Tu','W','Th','F','Sa','Su'],from,to)?.daysByWeekCount;
    for(const [week,count] of Object.entries(spots.weekly)){
      const days=printedDays?.get(count)??time.days;
      const daily=printedDays?.has(count)?[{days,count:count/days.length}]:
        line.spotsPerDay?[{days,count:line.spotsPerDay}]:rotation?.groups;
      if(daily?.length&&daily.reduce((s,r)=>s+r.days.length*r.count,0)===count&&
        daily.flatMap(r=>r.days).sort().join()===days.join()&&
        days.every(day=>plus(week,day)>=start&&plus(week,day)<=end)){
        for(const pattern of daily)for(const day of pattern.days)add(week,[day],pattern.count);
      }else add(week,days,count);
    }
  }
  for(const {station,week,rows} of groups.values()){
    const known=rows.filter(r=>!r.dayOnly);
    if(known.length!==rows.length){
      // Known windows may share dates if the hour gap fits. Unknown ones need their own dates.
      const separate=rows.map(r=>!r.dayOnly?r:{...r,windows:r.windows.map(w=>{
        const day=Math.floor(w.start/1440)*1440;
        return {start:day,end:day+1};
      })});
      if(fits(separate)!==true)notes.add(station+' — confirm end times for 1 hour separation on '+rows.filter(r=>r.dayOnly).map(r=>r.label).join(', ')+'.');
    }
    if(known.length<2)continue;
    const possible=fits(known);
    if(possible===false)errors.add(station+' — the week of '+week+' cannot fit 1 hour separation across '+[...new Set(known.map(r=>r.label))].join(', ')+'.');
    if(possible===undefined)notes.add(station+' — check combined airing times in the week of '+week+'.');
  }
  return {errors:[...errors],notes:[...notes]};
}

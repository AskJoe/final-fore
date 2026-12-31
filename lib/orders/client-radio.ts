import type {PrintOrder} from './print-markup';
import {programRates} from './program-rates';
import {orderTime} from './order-time';

type Line=PrintOrder['lines'][number];

// Legacy, daypart-only placements. Prefer submitted facts and station labels.
// Mid formats come from reviewed rep quotes, WHQG and KUBL from the same buys,
// and remaining North formats from station listings.
const formats:Record<string,Record<string,string>>={
  'epic3-hill-cincinnati':{'WGRR-FM':'Classic Hits'},
  'epic3-hill-lexington-ky':{'WKQQ-FM':'Rock - Classic Rock 80s core','WMXL-FM':'AC - Mainstream'},
  'epic3-hill-nashville':{'WJXA-FM':'Adult Contemporary'},
  'epic3-chicagoland':{'WLS-FM':'Classic Hits'},
  'epic3-green-bay-appleton':{'WTAQ-AM':'News/Talk','WNCY-FM':'Country'},
  'epic3-madison':{WSJY:'Adult Contemporary'},
  'epic3-milwaukee-racine-kenosha':{'WHQG-FM':'Rock'},
  'epic3-salt-lake-ogden':{'KUBL-FM':'Country'},
};

export function radioLabels(line:Line,year:number,submitted:string){
  const [call,...tail]=line.station.trim().split(/\s+/);
  const suffix=tail.join(' ');
  const misplaced=/^M[-–]F \d/i.test(suffix);
  let program=misplaced&&!line.program.trim()?suffix:line.program;
  const prefix=program.match(/^(Country|Classic Hits|Classic Rock|News Talk|Adult Contemporary|Sports) · (?=(?:Morning drive|Midday|Afternoon drive|Evening)\b)/i);
  if(prefix)program=program.slice(prefix[0].length);
  const genre=submitted||(!misplaced&&suffix)||prefix?.[1]||
    (year===2027?formats[line.marketId]?.[call]:'')||'';
  // Some imports combine multiple blocks, repeating the call before each one.
  // Keep all the times together instead of selecting a single daypart.
  if(/^[WK][A-Z]{2,4}(?:-[AF]M)?$/.test(call)){
    const blocks=program.split(new RegExp('\\s+'+call+'\\s+(?:·\\s+)?(?=M[-–]F \\d)'));
    if(blocks.length>1&&blocks.every(b=>/^M[-–]F \d/.test(b))){
      return {genre,program,bundle:blocks.map(b=>b.slice(4)).join(' / ')};
    }
  }
  return {genre,program,bundle:''};
}

const weekdays=['mon','tue','wed','thu','fri','sat','sun'];
const day='(?:mon|tue|wed|thu|fri|sat|sun)';
const group=new RegExp('^(one|two|[1-9]\\d?) each ('+day+'(?:(?:, | and |/)'+day+')*)$','i');
export type RadioSplit={groups:{count:number;days:number[]}[];balanced?:number[]};

// The seven approved South orders retain their existing rotation wording.
const approvedSouth=new Set(['epic3-arkansas-nwa','epic3-austin','epic3-dallas-fort-worth-weatherford',
  'epic3-hill-houston','epic3-oklahoma-city','epic3-hill-san-antonio','epic3-hill-tampa']);

function balancedRotation(line:Line):RadioSplit|undefined{
  if(!line.weeks||approvedSouth.has(line.marketId)||!line.marketId.startsWith('epic3-')||!line.quantity||
    Object.keys(line.spotAssignments?.dated??{}).length)return;
  const days=orderTime(line.days).days;
  if(!days.length)return;
  const raw=line.workbook?.weekly?.trim();
  const counts=raw?raw.split(/\s+/).map(Number):[];
  if(counts.some(n=>!Number.isInteger(n)||n<0))return;
  const active=counts.filter(Boolean);
  if(active.length){
    if(active.reduce((sum,n)=>sum+n,0)!==line.quantity||line.weeks!=null&&line.weeks!==active.length||
      line.spotsPerWeek!=null&&active.some(n=>n!==line.spotsPerWeek))return;
  }else if(line.spotsPerWeek&&line.weeks&&line.spotsPerWeek*line.weeks===line.quantity){
    active.push(line.spotsPerWeek);
  }else return;
  return {groups:[],balanced:[...new Set(active)].sort((a,b)=>b-a)};
}

function dailyRange(count:number,days:number[],shortDays:string[]){
  const low=Math.floor(count/days.length),high=Math.ceil(count/days.length);
  if(!low)return '1/day on '+count+' of '+days.map(d=>shortDays[d]).join('/');
  return (low===high?String(low):low+'–'+high)+'/day '+days.map(d=>shortDays[d]).join('/');
}

// Display the South rotation patterns only for a fixed buy with explicit run days.
// Specific dates and buyer instructions take precedence over a weekly pattern.
function weeklyRadioSplit(line:Line):RadioSplit|undefined{
  const frequency=line.spotsPerWeek;
  if(!frequency||!line.weeks||line.weeks*frequency!==line.quantity||
     Object.keys(line.spotAssignments?.dated??{}).length)return;
  const days=orderTime(line.days).days;
  if(!days.length)return;
  if(frequency%days.length===0)return {groups:[{count:frequency/days.length,days}]};
  // Northwest Arkansas's seven-spot weekday rotation.
  if(frequency===7&&days.join()==='0,1,2,3,4')
    return {groups:[{count:2,days:[0,4]},{count:1,days:[1,2,3]}]};
}

// Legacy packages carry the per-program counts only in the original schedule.
// Display them in program order only when names, spots and dollars reconcile.
function packageDaily(line:Line,shortDays:string[]){
  const schedule=line.workbook?.approved?.schedule;
  if(!schedule||line.workbook?.weekly||line.spotsPerWeek||line.spotsPerDay||
    approvedSouth.has(line.marketId)||!line.marketId.startsWith('epic3-')||
    Object.keys(line.spotAssignments?.dated??{}).length)return '';
  const rates=programRates(schedule,line.quantity,line.amount);
  if(!rates.length)return '';
  const labels=[line.station,line.program].filter(Boolean).join(' · ').split(/\r?\n/);
  const rows=schedule.trim().split(/\r?\n/);
  if(rows.length!==labels.length)return '';
  const result=[];
  for(const [i,row] of rows.entries()){
    const label=row.split(' · $')[0];
    if(label!==labels[i])return '';
    const slot=label.slice(line.station.split(/\s+/)[0].length).replace(/^ · /,'').trim();
    const days=orderTime(slot).days;
    const counts=[...new Set(row.split(' · by week ')[1].split(',').map(Number).filter(Boolean))];
    if(!days.length||!counts.length)return '';
    const ranges=[...new Set(counts.map(n=>dailyRange(n,days,shortDays)))];
    const time=rows.length===1?'':slot.replace(/^M[-–]F\s+/,'')+' ';
    result.push(time+ranges.join(', '));
  }
  return result.join(' · ');
}

// Only structured counts cross into the client sheet. Pricing, research and
// buyer follow-up text in the same private note must never be copied there.
export function savedRadioSplit(line:Line):RadioSplit|undefined{
  if(line.media!=='Radio'||line.spotsPerDay!=null)return;
  const note=(line.notes||line.workbook?.internalNotes||'').trim();
  const matches=[...note.matchAll(/(?:^|\.\s+|\n+|\d+ spots over \w+ active weeks, )((?:one|two|\d+) each [^.\n]+?)(?: at (?:the iHeart approved )?\$\d+(?:\.\d\d)?| for \w+ active weeks)?(?=\.(?:\s|$)|$)/gi)];
  if(!matches.length&&!/\b(?:each (?:mon|tue|wed|thu|fri|sat|sun)|per day|daily)\b|\/day\b/i.test(note))
    return weeklyRadioSplit(line)??balancedRotation(line);
  if(matches.length!==1)return;
  const groups:RadioSplit['groups']=[];
  for(const clause of matches[0][1].toLowerCase().split(/ and (?=(?:one|two|\d+) each )/)){
    const match=clause.match(group);
    if(!match)return;
    const count=match[1]==='one'?1:match[1]==='two'?2:Number(match[1]);
    groups.push({count,days:match[2].split(/, | and |\//).map(d=>weekdays.indexOf(d))});
  }
  return {groups};
}

export function radioDaily(line:Line,days:number[],frequency:number,shortDays:string[]){
  if(line.pendingSpots||line.spotAssignments?.pending)return '';
  if(line.radioSplit==null){
    const legacy=packageDaily(line,shortDays);
    if(legacy)return legacy;
  }
  if(!days.length)return '';
  const split=line.spotsPerDay!=null
    ? {groups:[{count:line.spotsPerDay,days}]}
    : line.radioSplit===undefined?savedRadioSplit(line):line.radioSplit;
  if(split?.balanced){
    const current=balancedRotation(line)?.balanced;
    if(!current||current.join()!==split.balanced.join())return '';
    const ranges=[...new Set(current.map(n=>dailyRange(n,days,shortDays)))];
    return ranges.length===1?ranges[0]:current.map(n=>dailyRange(n,days,shortDays)+' ('+n+'/wk)').join(' · ');
  }
  if(!split||!Number.isInteger(frequency)||frequency<=0)return '';
  const weekly=line.workbook?.weekly?.trim();
  const counts=weekly?.split(/\s+/).map(Number);
  if(counts&&(counts.some(n=>n!==0&&n!==frequency)||counts.reduce((s,n)=>s+n,0)!==line.quantity))return '';
  if(!counts&&line.spotsPerDay==null&&(!line.weeks||line.weeks*frequency!==line.quantity))return '';
  const assigned=split.groups.flatMap(g=>g.days).sort((a,b)=>a-b);
  if(assigned.join()!==days.join()||split.groups.reduce((s,g)=>s+g.count*g.days.length,0)!==frequency)return '';
  return split.groups.map(g=>g.count+'/day '+g.days.map(d=>shortDays[d]).join('/')).join(', ');
}

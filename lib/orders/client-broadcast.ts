import type {PrintOrder} from './print-markup';
import {orderTime} from './order-time';
import {midRadioRotation,radioDaily,radioLabels} from './client-radio';
import {clientProgram,radioDaypart,midProgramTitle} from './client-programs';
import {clientStation,placementLabel} from './placement-label';

type Line=PrintOrder['lines'][number];
const dayNames=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const shortDays=['M','Tu','W','Th','F','Sa','Su'];
const dayMs=86400000;
const monday=(date:string)=>{
  const ms=Date.parse(date);
  return ms-(new Date(ms).getUTCDay()+6)%7*dayMs;
};
const monthDay=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const iso=(ms:number)=>new Date(ms).toISOString().slice(0,10);
const clock=(minutes:number,suffix=true)=>{
  const hour=Math.floor(minutes/60)%24;
  return String(hour%12||12)+(minutes%60?':'+String(minutes%60).padStart(2,'0'):'')+
    (suffix?hour<12?'A':'P':'');
};
function weekRanges(indices:number[]){
  if(indices.length<=8)return indices.join(', ');
  const ranges:string[]=[];
  for(let i=0;i<indices.length;i++){
    const first=indices[i];
    while(indices[i+1]===indices[i]+1)i++;
    const last=indices[i];
    ranges.push(first===last?String(first):first+(last===first+1?', ':'–')+last);
  }
  return ranges.join(', ');
}

// Week 1 belongs to the campaign. A placement can start later or skip weeks.
// Keep the stored flight and spot assignments intact. Only the printed span changes.
function schedule(line:Line,doc:PrintOrder,days:number[]){
  const start=line.start||doc.start,end=line.end||doc.end;
  const pending=line.pendingSpots??line.spotAssignments?.pending??0;
  const fallback={start,end,frequency:line.spotsPerWeek??'',weeks:line.weeks??'',weekGroups:undefined,
    note:pending?pending+' pending':''};
  const raw=line.workbook?.weekly?.trim();
  if(!raw || !/^\d+(?:\s+\d+)*$/.test(raw))return fallback;
  const counts=raw.split(/\s+/).map(Number);
  const weeks=counts.flatMap((n,i)=>n?[i]:[]);
  if(!weeks.length || (line.quantity!=null && counts.reduce((s,n)=>s+n,0)+pending!==line.quantity))return fallback;
  const first=weeks[0],last=weeks[weeks.length-1];
  const values=[...new Set(weeks.map(i=>counts[i]))].sort((a,b)=>a-b);
  const frequency=values.length<=2?values.join(' or '):values[0]+'–'+values.at(-1);
  const anchor=monday(start),base=monday(doc.start);
  const offset=Number.isFinite(base)&&base<=anchor?(anchor-base)/(7*dayMs):0;
  const week=(i:number)=>offset+1+i;
  const valid=Number.isFinite(anchor)&&Number.isFinite(Date.parse(end))&&anchor+last*7*dayMs<=Date.parse(end);
  const gaps=counts.flatMap((n,i)=>n?[]:[i]);
  const skipped=anchor+(7*gaps[0]+days[0])*dayMs;
  let note='',from=start,to=end;
  if(values.length===1 && gaps.length===1 && days.length===1 && valid &&
     skipped>=Date.parse(start) && skipped<=Date.parse(end)){
    note='Skip '+monthDay.format(skipped);
    const lastAiring=anchor+(last*7+days[0])*dayMs;
    if(!pending && gaps[0]>last && lastAiring>=Date.parse(start) && lastAiring<=Date.parse(end)){
      to=iso(lastAiring);
    }
  }else{
    if(valid){
      if(first>0)from=iso(anchor+first*7*dayMs);
      if(last<counts.length-1)to=iso(Math.min(Date.parse(end),anchor+(last*7+6)*dayMs));
    }
    if(values.length>1){
      note=last-first<4?'Weekly '+counts.slice(first,last+1).join(' / '):
        values.map(n=>n+' in weeks '+weekRanges(weeks.filter(i=>counts[i]===n).map(week))).join(' · ');
    }else if(weeks.length!==last-first+1 || (!valid && gaps.length)){
      note='Weeks '+weekRanges(weeks.map(week));
    }
  }
  const weekGroups=valid&&values.length>1?new Map(values.map(n=>[n,weeks.filter(i=>counts[i]===n).map(week)])):undefined;
  return {start:from,end:to,frequency,weeks:weeks.length,note:[note,fallback.note].filter(Boolean).join(' · '),weekGroups};
}

function titleCase(show:string,call:string){
  if(show!==show.toUpperCase())return show;
  return show.replace(/[A-Z]+[0-9]*/g,(word,index)=>{
    if(word.replace(/\d+$/,'')===call || /^(?:ABC|NBC|CBS|FOX|CW|PBS|ESPN|CNN|NFL|NBA|MLB|NHL|NCAA|AM|PM|TV\d*|USA|[AP])$/.test(word))return word;
    if(index && /^(?:AT|IN|ON|OF|THE|AND|TO|WITH)$/.test(word))return word.toLowerCase();
    return word[0]+word.slice(1).toLowerCase();
  });
}

// Keep the periods in the stored copy. A trailing period before a dash
// otherwise makes a full range such as 11 a.m.–1 p.m. look like one time.
function clientTime(days:string,...slots:string[]){
  return orderTime(days,...slots.map(s=>s.replace(/(\d\s*[ap])\.?m\./gi,'$1m')));
}

export function clientBroadcast(line:Line,doc:PrintOrder){
  const year=Number((line.start||doc.start).slice(0,4));
  const radio=line.media==='Radio';
  const [call]=line.station.trim().split(/\s+/);
  const station=radio?call:clientStation(line.marketId,line.station.trim(),year,line.source?.facts);
  const fact=(label:RegExp)=>{
    const value=line.source?.facts?.find(f=>label.test(f.label))?.value;
    return typeof value==='string'?value.trim():'';
  };
  const labelsForRadio=radio?radioLabels(line,year,fact(/^(?:genre|station format)$/i)):null;
  const genre=labelsForRadio?.genre||'';
  // A preview may already contain the internal label from the planning grid.
  const program=(labelsForRadio?.program??placementLabel({...line,station,media:'TV'},year,'client'))
    .replace(/\s*·\s*Title unverified\s*$/i,'');
  const [name,...parts]=program.split(/\s+·\s+/);
  const submitted=fact(/^(?:show|program)(?: name| title)?$/i);
  const slot=fact(/^(?:schedule|daypart)$/i);
  const {days,start,end}=clientTime(line.days,line.days,...parts,program,slot);
  const {weekGroups,...flight}=schedule(line,doc,days);
  const labels=days.map(i=>shortDays[i]).join('/');
  // The KOA game buy lists eligible days. It has no daily airings to infer.
  const gameBuy=radio&&line.marketId==='epic3-denver'&&/^KOA(?:-AM)?$/i.test(call)&&
    /^Colorado Rockies Games$/i.test(program.trim());
  const rotation=gameBuy?undefined:midRadioRotation(line,year,days,shortDays,start,end);
  const run=rotation?.run??(labels==='M/Tu/W/Th/F'?'M-F':labels==='M/Tu/W/Th/F/Sa/Su'?'M-Su':labels||line.days);
  const day=days.length===1?dayNames[days[0]]:run;
  let daily='';
  if(rotation?.rotations.size===1){
    daily=rotation.rotations.get(Number(flight.frequency))??'';
  }else if(rotation&&weekGroups){
    // Pair the rotation with its campaign weeks once, in airing order.
    daily=[...weekGroups].sort((a,b)=>a[1][0]-b[1][0]).map(([n,weeks])=>{
      const range=weeks.length>2&&weeks.at(-1)!-weeks[0]+1===weeks.length?weeks[0]+'–'+weeks.at(-1):weekRanges(weeks);
      return rotation.rotations.get(n)+' ('+(weeks.length===1?'wk ':'wks ')+range+')';
    }).join(' · ');
    flight.note='';
  }
  if(radio&&!gameBuy&&!daily)daily=radioDaily(line,days,Number(flight.frequency),shortDays);
  if(daily&&flight.note.includes(' in weeks ')){
    // Compact a variable flight without losing the campaign week numbers.
    flight.note=flight.note.replace(/(\d+) in weeks (\d+(?:, \d+)*)/g,(_,count,list)=>{
      const weeks=String(list).trim().split(', ').map(Number);
      const range=weeks.length>2&&weeks.at(-1)!-weeks[0]+1===weeks.length?weeks[0]+'–'+weeks.at(-1):weeks.join(', ');
      return count+' in '+(weeks.length===1?'wk ':'wks ')+range;
    });
  }
  if(labelsForRadio?.bundle)return {...flight,station,genre,run,daily,title:labelsForRadio.bundle,
    detail:[daily||day,flight.note].filter(Boolean).join(' · ')};
  let time=start==null?'':end==null?clock(start):
    clock(start,Math.floor(start/720)!==Math.floor(end/720))+'–'+clock(end);
  const detail=parts.filter(p=>clientTime(line.days,p).start==null && p!==line.days &&
    !(flight.note && /^(?:Weekly \d+ *\/|Weeks? \d|Skip \w+ \d)/i.test(p)));
  let title=name;
  if(radio&&time&&/^(?:Morning drive|Midday|Afternoon drive|Evening) \d/i.test(name)){
    title=name.replace(/ \d.*$/,'');
  }
  if(radio && parts.length>=2 && (name===genre||name==='Radio'))title=detail.shift()||name;
  if(start!=null && /^(?:M-F|Mo-Fr|Sa|Su|Sat|Sun|Weekdays?)\s+\d/i.test(name)){
    if(submitted && submitted!==name)title=submitted;
    else if(radio)title=start<600?'Morning drive':start<900?'Midday':start<1140?'Afternoon drive':'Evening';
    else if(/\bnews$/i.test(name))title=call.split('-')[0]+' News';
  }
  if(!radio && start!=null){
    const weekday=days.length===1?dayNames[days[0]]:'';
    if(weekday && new RegExp('\\s+\\('+weekday+'\\)$','i').test(title))title=title.replace(/\s+\(\w+\)$/,'');
    title=title.replace(/\b(SAT|SUN) AM NEWS\s*@\s*\d{1,2}(?::\d\d)?\s*AM$/i,
      (_,d)=>d.toUpperCase()==='SAT'?'Saturday Morning News':'Sunday Morning News');
    title=title.replace(/\b(NEWS(?: AT)?)\s+(\d{1,2})(?::?(\d\d))?\s*(?:[AP]M?)?$/i,
      (all,prefix,h,m)=>Number(h)===(Math.floor(start/60)%12||12)&&Number(m||0)===start%60?
        prefix+' '+clock(start).replace(/([AP])$/,' $1M'):all);
  }
  if(year===2027&&start!=null){
    if(radio&&end!=null)title=radioDaypart(line.marketId,title,start);
    if(radio&&line.marketId==='epic3-omaha'&&station==='KOZN-AM'&&start===14*60&&end===18*60&&title==='Midday')
      title='Afternoon';
    if(!radio){
      ({title,time}=clientProgram(line.marketId,station,day,clock(start),time,titleCase(title,call.split('-')[0])));
      title=midProgramTitle(line.marketId,station,title,clock(start));
      if(line.marketId==='epic3-colorado-springs'&&station==='KKTV-CBS'&&day==='Sun'&&detail[0]==='Sunday')
        detail.shift();
    }
  }
  if(radio && time && clientTime(line.days,title).start==null){
    title=[titleCase(title,call.split('-')[0]),time].filter(Boolean).join(' · ');
  }
  const timing=daily||(time?(radio?day:[day,time].filter(Boolean).join(' ')):
    days.length && run!==line.days && /\d/.test(line.days)?line.days:'');
  return {...flight,station,genre,run,daily,title:titleCase(title,call.split('-')[0]),
    detail:[timing,...detail,flight.note].filter(Boolean).join(' · ')};
}

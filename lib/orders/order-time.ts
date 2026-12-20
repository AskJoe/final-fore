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

export function programWithoutSchedule(program:string){
 return cleanTime(program).replace(dayPrefix,'').replace(timeRange,'').replace(clockTime,'');
}

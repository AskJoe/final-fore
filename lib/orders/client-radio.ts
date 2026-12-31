import type {PrintOrder} from './print-markup';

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
export type RadioSplit={groups:{count:number;days:number[]}[];hourApart:boolean};

// Only structured counts cross into the client sheet. Pricing, research and
// buyer follow-up text in the same private note must never be copied there.
export function savedRadioSplit(line:Line):RadioSplit|undefined{
  if(line.media!=='Radio'||line.spotsPerDay!=null)return;
  const note=(line.notes||line.workbook?.internalNotes||'').trim();
  const matches=[...note.matchAll(/(?:^|\.\s+|\n+|\d+ spots over \w+ active weeks, )((?:one|two|\d+) each [^.\n]+?)(?: at (?:the iHeart approved )?\$\d+(?:\.\d\d)?| for \w+ active weeks)?(?=\.(?:\s|$)|$)/gi)];
  if(matches.length!==1)return;
  const groups:RadioSplit['groups']=[];
  for(const clause of matches[0][1].toLowerCase().split(/ and (?=(?:one|two|\d+) each )/)){
    const match=clause.match(group);
    if(!match)return;
    const count=match[1]==='one'?1:match[1]==='two'?2:Number(match[1]);
    groups.push({count,days:match[2].split(/, | and |\//).map(d=>weekdays.indexOf(d))});
  }
  const spacing=note.match(/(?:^|\.\s+)Keep at least one hour between ([WK][A-Z]{2,4}) spots\./);
  return {groups,hourApart:!!spacing&&spacing[1]===line.station.split(/[-\s]/)[0]};
}

export function radioDaily(line:Line,days:number[],frequency:number,shortDays:string[]){
  const split=line.radioSplit??savedRadioSplit(line);
  if(!split||!days.length||line.spotsPerDay!=null||line.pendingSpots||line.spotAssignments?.pending)return '';
  const weekly=line.workbook?.weekly?.trim();
  const counts=weekly?.split(/\s+/).map(Number);
  if(counts&&(counts.some(n=>n!==0&&n!==frequency)||counts.reduce((s,n)=>s+n,0)!==line.quantity))return '';
  if(!counts&&(!line.weeks||line.weeks*frequency!==line.quantity))return '';
  const assigned=split.groups.flatMap(g=>g.days).sort((a,b)=>a-b);
  if(assigned.join()!==days.join()||split.groups.reduce((s,g)=>s+g.count*g.days.length,0)!==frequency)return '';
  return split.groups.map(g=>g.count+'/day '+g.days.map(d=>shortDays[d]).join('/')).join(', ')+
    (split.hourApart?' · ≥1 hr apart':'');
}

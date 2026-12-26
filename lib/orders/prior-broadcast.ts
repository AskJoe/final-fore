import { orderTime, programWithoutSchedule } from './order-time';
import type { PriorBroadcastPlacement, PriorBroadcastRate } from './verified-inputs';

function callSign(value: string) {
  const match=value.trim().toUpperCase().match(/^([A-Z][A-Z0-9]{2,6})(?:[- ](AM|FM))?\b/);
  return match ? [match[1],match[2]].filter(Boolean).join('-') : '';
}

function programName(value: string, station: string) {
  return programWithoutSchedule(value.replace(/\b(\d{1,2})(\d\d)([ap]m?)\b/gi,'$1:$2$3'))
    .replace(/[^a-z0-9]+/g,' ').trim().split(/ +/)
    .filter(word=>word!==station.toLowerCase()&&!/^(?:at|mon|tue|wed|thu|fri|sa|sat|su|sun|pm|am)$/.test(word))
    .join(' ');
}

function priorMatches<T extends PriorBroadcastPlacement>(placements: T[]) {
  const byStation = new Map<string,T[]>();
  for (const placement of placements) {
    const station = callSign(placement.station);
    if (!station || placement.startMinute===null || !placement.days.length) continue;
    const key = placement.media+':'+station;
    const matches = byStation.get(key)??[];
    matches.push(placement);
    byStation.set(key,matches);
  }
  return (media: PriorBroadcastPlacement['media'], station: string, program: string, days: string, slot: string) => {
    const call = callSign(station);
    const match = byStation.get(media+':'+call);
    if (!match) return [];
    const window=orderTime(days,slot,program);
    if (window.start===null || !window.days.length) return [];
    const title = media==='TV'?programName(program,call):'';
    return match.filter(prior=>{
      if (prior.startMinute!==window.start || !prior.days.some(day=>window.days.includes(day))) return false;
      if (media==='Radio') return prior.endMinute!==null&&prior.endMinute===window.end;
      if (prior.endMinute!==null&&window.end!==null&&prior.endMinute!==window.end) return false;
      return title!==''&&title===programName(prior.program,call);
    });
  };
}

export function priorPlacementMatcher(placements: PriorBroadcastPlacement[]) {
  const find = priorMatches(placements);
  return (...offer: Parameters<typeof find>) => find(...offer).length > 0;
}

export type PriorRate = Omit<PriorBroadcastRate,'media'|'rate'> & {rate:number|null;source?:string};

export function spotLength(format:string) {
  return format.trim().match(/^:?(\d+)(?:\.0+)?(?:\s*(?:s|sec(?:onds?)?|["”]))?$/i)?.[1];
}

export function priorRateMatcher(media:PriorBroadcastPlacement['media'], lines:PriorRate[]) {
  const find=priorMatches(lines.flatMap(line=>{
    if (!line.rate || !spotLength(line.format)) return [];
    const window=orderTime(line.days,line.program);
    const schedule=line.schedule??{days:window.days,startMinute:window.start,endMinute:window.end};
    const cpm=line.cpmCents??(line.quantity&&line.impressions?line.rate*line.quantity*1000/line.impressions:null);
    return [{...schedule,media,station:line.station,program:line.program,rate:line.rate,cpm,
      impressionsPerSpot:line.quantity&&line.impressions?line.impressions/line.quantity:null,
      length:spotLength(line.format),source:line.source}];
  }));
  return (station:string,program:string,days:string,slot:string,format:string)=>{
    const length=spotLength(format);
    if (!length) return null;
    const matches=find(media,station,program,days,slot).filter(prior=>prior.length===length);
    // A historical rate only covers the current rotation if every offered day is represented.
    const window=orderTime(days,slot,program);
    if (!matches.length || !window.days.every(day=>matches.some(match=>match.days.includes(day)))) return null;
    const rates=new Set(matches.map(match=>match.rate));
    if (rates.size!==1) return null;
    const cpms=new Set(matches.map(match=>match.cpm));
    const impressions=new Set(matches.map(match=>match.impressionsPerSpot));
    const sources=new Set(matches.map(match=>match.source).filter(Boolean));
    return {rate:[...rates][0],cpm:cpms.size===1?[...cpms][0]:null,
      ...(impressions.size===1&&[...impressions][0]!=null&&{impressionsPerSpot:[...impressions][0]}),
      source:sources.size===1?[...sources][0]:undefined};
  };
}

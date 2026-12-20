import { orderTime, programWithoutSchedule } from './order-time';
import type { PriorBroadcastPlacement } from './verified-inputs';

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

export function priorPlacementMatcher(placements: PriorBroadcastPlacement[]) {
  const byStation = new Map<string,PriorBroadcastPlacement[]>();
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
    if (!match) return false;
    const window=orderTime(days,slot,program);
    if (window.start===null || !window.days.length) return false;
    const title = media==='TV'?programName(program,call):'';
    return match.some(prior=>{
      if (prior.startMinute!==window.start || !prior.days.some(day=>window.days.includes(day))) return false;
      if (media==='Radio') return prior.endMinute!==null&&prior.endMinute===window.end;
      if (prior.endMinute!==null&&window.end!==null&&prior.endMinute!==window.end) return false;
      return title!==''&&title===programName(prior.program,call);
    });
  };
}

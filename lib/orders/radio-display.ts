import reviewedGenres from '@/data/weed-man-radio-quote-genres.json';
import {broadcastCallsign} from './broadcast-radio-evidence';
import type {OrderLine} from './store';

// Reviewed format cells are bound to the content hash of the original rep workbook.
const genres:Record<string,Record<string,string>>=reviewedGenres;
export function submittedRadioGenre(hashes:string[],station:string) {
  const values=new Set(hashes.flatMap(hash=>{
    const genre=genres[hash]?.[station.trim().toUpperCase()];
    return genre?[genre]:[];
  }));
  return values.size===1?[...values][0]:'';
}

// Resolve the reviewed format before reducing the source facts for the browser.
// Never write display-only metadata back to a saved quote or order.
export function withRadioGenre<T extends {media:string;station:string;source?:OrderLine['source']}>(line:T):T {
  if(line.media!=='Radio'||line.source?.kind!=='broadcast'||!line.source.facts||
     /\s/.test(line.station.trim()))return line;
  const facts=line.source.facts;
  if(facts.some(f=>/^(genre|station format)$/i.test(f.label)&&typeof f.value==='string'&&f.value.trim()))return line;
  const hashes=facts.flatMap(f=>f.label==='Source content hashes'&&typeof f.value==='string'
    ?f.value.split(',').map(hash=>hash.trim()):[]);
  const genre=submittedRadioGenre(hashes,line.station);
  if(!genre)return line;
  const rest=facts.filter(f=>!/^(genre|station format)$/i.test(f.label));
  return {...line,source:{...line.source,facts:[...rest,{label:'Genre',value:genre}]}};
}

export function savedRadioDetails(line:Pick<OrderLine,'media'|'station'|'source'>) {
  if(line.media!=='Radio')return {};
  const facts=line.source?.facts;
  const fact=(labels:RegExp)=>facts?.find(f=>labels.test(f.label)&&typeof f.value==='string'&&f.value.trim())?.value as string|undefined;
  const legacyGenre=line.station.match(/^[WK][A-Z]{2,4}(?:-(?:AM|FM))?\s+(.+)$/i)?.[1];
  return {radioGenre:fact(/^(?:genre|station format)$/i)||legacyGenre,
    radioTitle:fact(/^(?:show(?: name| title)?|program(?: name| title)?)$/i),
    radioRotation:fact(/^(?:schedule|daypart)$/i)};
}

export function radioProgramLabel(program:string,rotation='',genre='',title='') {
  const placement=title&&title.trim().toLowerCase()!==program.trim().toLowerCase()?program||rotation:rotation||program;
  const label=title?[title,placement]:[program||rotation];
  const parts=[...label,genre].map(part=>part.trim()).filter(Boolean);
  return parts.filter((part,index)=>parts.findIndex(item=>item.toLowerCase()===part.toLowerCase())===index).join(' · ');
}

export function marketRadioGenres(rows:{station:string;genre?:string}[]) {
  const byStation=new Map<string,Set<string>>();
  for(const row of rows){
    const call=broadcastCallsign(row.station);
    if(!call||!row.genre)continue;
    const found=byStation.get(call)??new Set<string>();
    found.add(row.genre);
    byStation.set(call,found);
  }
  return Object.fromEntries([...byStation].flatMap(([call,found])=>found.size===1?[[call,[...found][0]]]:[]));
}

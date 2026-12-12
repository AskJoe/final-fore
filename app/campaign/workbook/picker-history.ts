import type {BroadcastEvidence} from '@/lib/orders/broadcast-comparison';
import type {PickRow} from './picker';

export type HistoryData={orders:PickRow[];reviewed:BroadcastEvidence[];year:number;market:string;media:string};
const norm=(s='')=>s.trim().toUpperCase().replace(/\s+/g,' ');
const call=(s='')=>norm(s).replace(/-(ABC|CBS|NBC|FOX|CW)$/,'');
const duration=(s='')=>norm(s).match(/^:?(\d+)(?:S| SEC)?$/)?.[1];
const day=(s='')=>norm(s).split(/[ /]/)[0].replace(/^MO-FR$/,'M-F').replace(/^SAT$/,'SA').replace(/^SUN$/,'SU');
const time=(s='')=>{
 // In "5:30-6P" the suffix applies to both endpoints.
 const expanded=norm(s).replace(/(\d{1,2}(?::\d{2})?)\s*[-–]\s*\d{1,2}(?::\d{2})?([AP])\b/,'$1$2');
 const m=expanded.match(/\b(\d{1,2})(?::?(\d\d))?\s*([AP])M?\b/);
 return m?Number(m[1])+':'+(m[2]||'00')+m[3]:'';
};
function reviewedMatch(row:PickRow,r:BroadcastEvidence){
 const [station,...title]=r.placement.split(' · ');
 if(!station||call(row.station)!==call(station)||row.audience!==r.currentAudience||day(row.days)!==r.days)return false;
 if(!row.format)return norm(row.placement)===norm(r.placement);
 if(duration(row.format)!=='30')return false;
 const slot=title.at(-1);
 const listed=time(row.days),named=time(row.show);
 if(listed&&named&&listed!==named)return false;
 const start=listed||named;
 if(start&&time(slot)&&start!==time(slot))return false;
 if(norm(row.show)===norm(title.join(' · '))||norm(row.show)===norm(r.priorProgram))return true;
 // Station submissions often put the time and day after the show title.
 const name=norm(title.slice(0,-1).join(' '));
 const daySuffix=norm(row.show).match(/ (SUN|SAT|M-F)$/)?.[1];
 if(daySuffix&&day(daySuffix)!==r.days)return false;
 const show=norm(row.show).replace(/\s+(?:AT )?\d{1,2}(?::?\d\d)?[AP]M?(?: (?:SUN|SAT|M-F))?$/,'');
 return !!name&&show===name&&!!start&&start===time(slot);
}

export function priorMetrics(row:PickRow,data:HistoryData){
 const {orders,reviewed,year,market,media}=data;
 if(!row.station||!row.show||!row.days||media==='Digital')return;
 const links=year===2027?reviewed.filter(r=>r.marketId===market&&r.media===media&&reviewedMatch(row,r)):[];
 if(links.length>1)return;
 const link=links[0];
 const exact=orders.filter(o=>o.period===String(year-1)&&call(o.station)===call(row.station)&&
  norm(o.show)===norm(row.show)&&norm(o.days)===norm(row.days)&&duration(o.format)&&duration(o.format)===duration(row.format));
 if(exact.length>1)return;
 const old=exact[0];
 if(link&&(!(link.spots>0)||!link.source))return;
 const audience=link?link.imps/link.spots:old?.priorAudience;
 const rate=link?link.rate:old?.priorRate;
 if(!rate||rate<=0||!audience||audience<=0)return;
 if(old&&link&&(old.priorRate!==rate||old.priorAudience!==audience))return;
 return {Rate:rate/100,Audience:audience,CPM:Math.round(rate*1000/audience)/100};
}

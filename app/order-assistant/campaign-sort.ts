import type { Spot } from '../../lib/order-assistant/campaign-planning';

export type SortKey = 'pick'|'station'|'priorOrder'|'audience'|'rate'|'priorRate'|'rateChange'|
  'cpm'|'priorCpm'|'cpmChange'|'quality'|'negotiation';
export type CampaignSort = { key:SortKey; direction:'asc'|'desc' };
type SortSelection = { ids:readonly string[]; flags:Readonly<Record<string,number>> };
export const defaultCampaignSort:CampaignSort = {key:'audience',direction:'desc'};
const highestFirst = new Set<SortKey>(['pick','priorOrder','audience','rateChange','cpmChange','quality']);

export function nextCampaignSort(current:CampaignSort,key:SortKey):CampaignSort {
  return {key,direction:current.key===key?(current.direction==='asc'?'desc':'asc'):
    highestFirst.has(key)?'desc':'asc'};
}

export function percentageChange(current:number|null,prior:number|null):number|null {
  return current!==null && prior!==null && prior>0?(current-prior)/prior*100:null;
}

const collator=new Intl.Collator('en-US',{numeric:true,sensitivity:'base'});
export function sortCampaignSpots(spots:readonly Spot[],sort:CampaignSort,chosen:SortSelection):Spot[] {
  const picked=new Set(chosen.ids);
  const value=(spot:Spot):number|string|null=>{
    switch(sort.key){
      case 'pick': return Number(picked.has(spot.id));
      case 'station': return [spot.station,spot.program,String(spot.start).padStart(4,'0'),spot.slot].join('\u0001');
      case 'priorOrder': return Number(!!spot.onPriorOrder);
      case 'audience': return spot.audience;
      case 'rate': return spot.rate;
      case 'priorRate': return spot.priorRate;
      case 'rateChange': return percentageChange(spot.rate,spot.priorRate);
      case 'cpm': return spot.cpm;
      case 'priorCpm': return spot.priorCpm;
      case 'cpmChange': return percentageChange(spot.cpm,spot.priorCpm);
      case 'quality': return spot.quality;
      case 'negotiation': {
        const amount=chosen.flags[spot.id]??spot.negotiationRate;
        return !spot.approved && amount!==null && amount>0?amount:null;
      }
    }
  };
  const direction=sort.direction==='asc'?1:-1;
  return [...spots].sort((a,b)=>{
    const left=value(a),right=value(b);
    // Unavailable values stay last in either direction; ties retain the server's rank.
    if(left===null)return right===null?0:1;
    if(right===null)return -1;
    return direction*(typeof left==='number' && typeof right==='number'?left-right:collator.compare(String(left),String(right)));
  });
}

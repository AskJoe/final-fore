import type {PriorBroadcastRate} from '../orders/verified-inputs';

export function retainedCpm(row:PriorBroadcastRate) {
  return row.cpmCents??(row.quantity&&row.impressions?Math.round(row.rate*row.quantity*1000/row.impressions):null);
}

export function comparableCpm(priorCpm:number|null,stationHistory:readonly PriorBroadcastRate[],marketHistory:readonly PriorBroadcastRate[]) {
  if(priorCpm!=null)return {cents:priorCpm,basis:'Same verified 2026 buy' as const};
  for(const [history,basis] of [[stationHistory,'Station benchmark'],[marketHistory,'Market benchmark']] as const){
    const cpms=history.map(retainedCpm).filter((n):n is number=>n!==null&&n>0).sort((a,b)=>a-b);
    if(cpms.length){
      const mid=Math.floor(cpms.length/2);
      return {cents:Math.round((cpms[mid]+cpms[Math.floor((cpms.length-1)/2)])/2),basis,samples:cpms.length};
    }
  }
  return null;
}

export function compareSopPrice(input:{rate:number|null;priorRate:number|null;cpm:number|null;priorCpm:number|null;
  higherComparableAudience?:boolean;verifiedPoliticalWindow?:boolean}) {
  const {rate,priorRate,cpm,priorCpm}=input;
  if(rate==null)return {action:'Hold' as const,reason:'A price per spot is needed to evaluate this offer.'};
  if(cpm!=null&&priorCpm!=null&&cpm>priorCpm){
    return rate!=null&&priorRate!=null&&rate<priorRate
      ? {action:'Review' as const,reason:'The quote fell and CPM rose. Confirm comparable ratings and have Sarah resolve the two SOP pricing signals.'}
      : {action:'Negotiate' as const,reason:'CPM rose against the same prior buy. Verify the ratings basis and seek a better rate.'};
  }
  if(priorRate==null)return {action:'Review' as const,reason:'No verified paid rate for this exact slot. Use the separate CPM benchmark for negotiation context.'};
  if(rate>priorRate){
    if(input.higherComparableAudience||input.verifiedPoliticalWindow)return {action:'Review' as const,reason:'The higher rate may qualify for Sarah’s audience or political-window exception. Confirm the evidence before accepting it.'};
    return {action:'Negotiate' as const,reason:'The price exceeds the same prior buy. Confirm any documented audience increase or political-window exception.'};
  }
  if(cpm==null||priorCpm==null)return {action:'Review' as const,reason:'The rate is at or below last year’s paid price. Comparable ratings and CPM still need checking.'};
  return {action:'Consider' as const,reason:'Rate and CPM are at or below the same prior buy. Confirm current dates and inventory.'};
}

export function expandedDaysCpm(rateCents:number,days:readonly {count:number;impressionsPerSpot:number}[]) {
  if(!Number.isFinite(rateCents)||rateCents<=0||!days.length||days.some(day=>!Number.isInteger(day.count)||day.count<=0||
    !Number.isFinite(day.impressionsPerSpot)||day.impressionsPerSpot<=0))return null;
  const average=days.reduce((sum,day)=>sum+day.count*day.impressionsPerSpot,0)/days.reduce((sum,day)=>sum+day.count,0);
  return {average, cpmCents:Math.round(rateCents*1000/average)};
}

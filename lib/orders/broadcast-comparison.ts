import type {OrderLine} from './store';
import {placementLabel} from './placement-label';

export type BroadcastEvidence={
  marketId:string;media:string;placement:string;days:string;priorStation:string;priorProgram:string;
  rate:number;spots:number;imps:number;currentAudience:number;source:string;currentSource:string;
};
const dollars=(cents:number)=>'$'+(cents/100).toFixed(2);
const count=(n:number)=>n.toLocaleString('en-US',{maximumFractionDigits:2});
function change(ratio:number){
  return ratio===1?'same':(ratio>1?'+':'−')+(Math.abs(ratio-1)*100).toFixed(2)+'%';
}
export function comparison(line:OrderLine,year:number,records:BroadcastEvidence[]){
  if(year!==2027||line.media==='Digital'||line.noCharge||!line.rate||!line.quantity||!line.impressions||
    line.rate<0||line.quantity<0||line.impressions<0||line.feeBasisPoints||
    (line.amount!=null&&line.amount!==line.quantity*line.rate)||
    !/^(?::30|30|30s|30 sec)$/i.test(line.format.trim()))return '';
  const station=line.station.trim(),program=placementLabel(line,year).trim();
  const audience=line.impressions/line.quantity;
  const matches=records.filter(r=>r.marketId===line.marketId&&r.media===line.media&&
    r.days===line.days.toUpperCase()&&r.currentAudience===audience&&
    (station===r.priorStation||station===r.placement.split(' · ')[0])&&
    (program.toUpperCase()===r.priorProgram.toUpperCase()||program===r.placement.split(' · ').slice(1).join(' · ')));
  if(matches.length!==1)return '';
  const prior=matches[0];
  if(!prior.spots||!prior.imps||!prior.rate)return '';
  const oldAudience=prior.imps/prior.spots;
  const oldCPM=prior.rate*1000/oldAudience,currentCPM=line.rate*1000/audience;
  const ceiling=Math.floor(prior.rate*prior.spots*line.impressions/(prior.imps*line.quantity));
  const rateRatio=line.rate/prior.rate,impsRatio=audience/oldAudience;
  const reason=rateRatio===1?(impsRatio===1?'Rate and audience unchanged.':impsRatio<1?'Same rate, smaller audience.':'Same rate, larger audience.'):
    impsRatio===1?'Audience unchanged.':rateRatio<1&&impsRatio<1?
      (rateRatio>impsRatio?'Audience fell faster than the rate.':rateRatio===impsRatio?'Rate and audience fell equally.':'Rate fell faster than audience.'):
    rateRatio<1?'Lower rate, larger audience.':impsRatio<1?'Higher rate, smaller audience.':
    rateRatio>impsRatio?'Rate rose faster than audience.':rateRatio===impsRatio?'Rate and audience rose equally.':'Audience rose faster than the rate.';
  return [
    '2026 vs. 2027 · per spot'+(station==='KWTV-CBS'?' (weighted averages)':''),
    'Rate '+dollars(prior.rate)+' → '+dollars(line.rate)+' ('+change(rateRatio)+')',
    'Est. imps '+count(oldAudience)+' → '+count(audience)+' ('+change(impsRatio)+')',
    'CPM '+dollars(oldCPM)+' → '+dollars(currentCPM)+' ('+change(currentCPM/oldCPM)+')',
    reason,
    (currentCPM>oldCPM?'Ask for '+dollars(ceiling)+' or less.':'CPM match ceiling '+dollars(ceiling)+'.')
  ].join('\n');
}
export function withComparison(notes:string,summary:string){
  if(!summary||notes.includes(summary))return notes;
  return notes?notes+'\n\n'+summary:summary;
}

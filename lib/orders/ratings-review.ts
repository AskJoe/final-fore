import type {OrderLine} from './store';
import {calculatedOrderCpm,orderLineCharges} from './metrics';
import {spring,type Rating} from '../../app/campaign/workbook/spring';

export function ratingReview(line:OrderLine,year:number,rows:Rating[]){
 const gross=orderLineCharges(line).media;
 const estimate=spring(rows,year,{placement:[line.station,line.program].join(' · '),
  spots:line.quantity??0,group:line.media,gross:gross??0});
 const status=!estimate.imps?'unverified':estimate.imps===line.impressions?'matched':'different';
 return {lineId:line.id,status,savedImpressions:line.impressions,savedCpmCents:calculatedOrderCpm(line),
  estimate,provisional:estimate.basis.includes(' · Spring ')};
}

// Apply only an explicitly reviewed radio estimate. Never replace the imported approval.
export function acceptRadioEstimate(line:OrderLine,year:number,rows:Rating[],expected:{imps:number;basis:string;hours:string}){
 if(line.media!=='Radio'||!line.workbook||!line.quantity||line.noCharge||!line.rate||line.amount!=null||
   !/^M-F$/i.test(line.days))throw Error('Unsupported schedule.');
 const {estimate,provisional}=ratingReview(line,year,rows);
 if(!estimate.imps||estimate.imps!==expected.imps||estimate.basis!==expected.basis||estimate.hours!==expected.hours)
  throw Error('Research changed. Reload the order.');
 const impressions=estimate.imps;
 const basis=estimate.basis+(provisional?' · provisional':'')+' · equal rotation';
 const terms=line.workbook.terms.replace(/^Nielsen · (?:Spring|Mar) \d{4} · A35-64(?: · provisional)? · equal rotation(?: · |$)/,'');
 const basisCounts=estimate.impressionBasis!;
 const whole=basisCounts.impressions%basisCounts.spots===0;
 const next={...line,impressions,audience:whole?basisCounts.impressions/basisCounts.spots:null,
  impressionBasis:whole?undefined:basisCounts,
  workbook:{...line.workbook,terms:[basis,terms].filter(Boolean).join(' · ')}};
 return {...next,calculatedCpm:calculatedOrderCpm(next)};
}

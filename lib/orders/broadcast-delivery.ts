import type {OrderLine} from './store';
import {orderTime} from './order-time';

export type ImpressionBasis={impressions:number;spots:number};

// Recover an accepted hourly estimate only if both the full original daypart
// and independently saved reference CPM still match the rated placement.
function ratedBasis(line:OrderLine):ImpressionBasis|undefined{
  const w=line.workbook;
  if(line.media!=='Radio'||!line.rate||line.days!=='M-F'||!w?.referenceCPM||
    w.approved?.placement!==line.station+' · '+line.program)return;
  const header=w.internalNotes.split('\n')[0].trim().match(/^Nielsen · (?:Mar|Spring) (\d{4}) · A35-64 · Equal rotation · (.+?)\.?$/);
  if(!header||Number(header[1])+1!==Number(line.start.slice(0,4)))return;
  const {start,end}=orderTime(line.days,line.program);
  const hours=header[2].split(', ');
  if(start==null||end==null||start%60||end>1440||end-start!==hours.length*60)return;
  let impressions=0;
  for(const [i,entry] of hours.entries()){
    const h=start/60+i;
    const match=entry.match(/^(\d{1,2}[ap]) ([1-9]\d{0,2}(?:,\d{3})*)$/);
    if(!match||match[1]!==String(h%12||12)+(h>=12?'p':'a'))return;
    impressions+=Number(match[2].replaceAll(',',''));
  }
  if(impressions>1_000_000_000||w.referenceCPM!=='$'+(line.rate*10*hours.length/impressions).toFixed(2))return;
  return {impressions,spots:hours.length};
}

export function scaleImpressions(basis:ImpressionBasis|undefined,quantity:number|null){
  return basis&&quantity!=null?Math.round(basis.impressions*quantity/basis.spots):null;
}

export function deliveryBasis(line:OrderLine):ImpressionBasis|undefined{
  if(line.media==='Digital')return;
  const basis=line.impressionBasis;
  if(basis&&(line.impressions==null||scaleImpressions(basis,line.quantity)===line.impressions))return basis;
  // An integer audience can be the rounded display of a more precise total.
  if(line.audience&&line.quantity&&line.impressions&&line.audience*line.quantity!==line.impressions&&
     Math.round(line.impressions/line.quantity)===line.audience)
    return {impressions:line.impressions,spots:line.quantity};
  if(line.audience&&line.audience>0)return {impressions:line.audience,spots:1};
  const rated=ratedBasis(line);
  if(rated&&(line.impressions==null||scaleImpressions(rated,line.quantity)===line.impressions))return rated;
  if(line.quantity&&line.impressions)return {impressions:line.impressions,spots:line.quantity};
}

// Keep the original ratio across edits, including clearing and re-entering
// a count. A rounded total for one flight is not a new audience measurement.
export function recount(line:OrderLine,quantity:number|null){
  if(line.media==='Digital'||(quantity===line.quantity&&line.impressions!=null))return {impressions:line.impressions};
  const basis=deliveryBasis(line);
  return {impressions:scaleImpressions(basis,quantity),...(basis&&(!line.audience||basis.spots!==1)&&{impressionBasis:basis})};
}

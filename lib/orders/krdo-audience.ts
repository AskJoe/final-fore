import reviewed from '../../data/krdo-comscore.json';

// Use the reviewed program averages only for the source schedule that was matched.
// Do not replace a new station submission or a newer campaign placement estimate.
export function krdoScope(campaignId:string|undefined,clientId:string,year:number,marketId:string){
  return campaignId===reviewed.campaign && clientId===reviewed.client &&
    year===reviewed.year && marketId===reviewed.market;
}

export function krdoEstimate(hashes:string[],locator:string|undefined,program:string,schedule:string){
  if(!hashes.includes(reviewed.availability))return;
  const match=reviewed.matches.find(m=>m.locator===locator && m.program===program && m.schedule===schedule);
  if(!match)return;
  return {value:Math.round(match.average),raw:String(match.average),unit:'households',derived:true,
    locator:reviewed.basis+' · '+match.report+' '+match.cell};
}

export function krdoCatalogAudience(program:string,days:string,previous:number|null|undefined){
  const match=reviewed.matches.find(m=>m.catalog===program && m.days===days);
  if(!match || (previous!=null && previous!==match.previous))return previous;
  return Math.round(match.average);
}

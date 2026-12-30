import type {OrderLine} from '@/lib/orders/store';
import type {OrderRuntime} from '@/lib/orders/runtime';
import type {Campaign} from './data';
import {StorageError} from '@/lib/store';
import {krdoCatalogAudience,krdoScope} from '@/lib/orders/krdo-audience';

// A closed set of description fields. No order references, prices, notes, approvals or spot assignments.
export function description(line:OrderLine){
 return {media:line.media,station:line.station,program:line.program,format:line.format,days:line.days,
  vendor:line.workbook?.vendor||'',start:line.start,end:line.end,
  impressions:line.media==='Digital'?line.impressions:null,audience:line.media==='Digital'?null:line.audience};
}
export type CatalogEntry={id:string;details:ReturnType<typeof description>};
export const programSummary=({details}:CatalogEntry)=>details.media!=='Digital'&&details.days==='By program';
export async function catalogEntries(ctx:OrderRuntime,c:Campaign,marketId:string,includeSummaries=false){
 const {data,error}=await ctx.admin.from('ff_campaign_placements').select('id,details')
  .match({campaign_id:c.id,client_id:c.clientId,year:c.year,market_id:marketId}).order('id');
 if(error)throw new StorageError('Could not read the campaign placements.');
 // A saved 'By program' summary describes several placements. Its programs
 // are individually negotiable through the rep's submissions.
 const entries=(data as CatalogEntry[]).filter(item=>includeSummaries||!programSummary(item));
 if(!krdoScope(c.id,c.clientId,c.year,marketId))return entries;
 return entries.map(item=>{
  const d=item.details;
  if(d.media!=='TV'||d.station!=='KRDO-ABC')return item;
  return {...item,details:{...d,audience:krdoCatalogAudience(d.program,d.days,d.audience)}};
 });
}
export function catalogLine(item:CatalogEntry,marketId:string):OrderLine{
 const {media,station,program,format,days,start,end,impressions,audience}=item.details;
 const id='catalog:'+item.id;
 return {id,media,marketId,source:{kind:media==='Digital'?'digital':'broadcast',id,researchRowId:id,label:'Campaign placement'},station,program,format,days,start,end,impressions,audience,
  rate:null,amount:null,quantity:null,noCharge:false,notes:''};
}

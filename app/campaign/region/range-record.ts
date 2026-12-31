import {createHash} from 'node:crypto';
import {z} from 'zod/v4';
import {check,InputError} from '@/lib/domain/types';
import type {OrderLine} from '@/lib/orders/store';
import {rangeEligible,summarizeRange,type RangeSource} from './time-range';

// Store only the stable source identities and the optional buyer figure in the
// existing campaign-scoped negotiation key. Prices and approval history stay separate.
const prefix='rotation-v1:';
const selection=z.object({
 sources:z.array(z.string().regex(/^[a-f0-9]{64}$/)).min(2).max(17),
 reported:z.number().int().positive().max(1_000_000_000).nullable()
}).strict();
export const createRangeInput=z.object({market:z.string(),range:selection,rate:z.number().int().min(1).max(100_000_000_000),
 note:z.string().trim().max(5000),confirmGap:z.boolean(),approve:z.boolean()}).strict();
type Flight={id:string;start:string;end:string};
export function rangeToken(c:RangeSource){
 if(!rangeEligible(c))return;
 return createHash('sha256').update(JSON.stringify([c.key,c.station,c.program,c.format,c.days,c.start,c.end,
  c.quotedImpressionsPerSpot,c.ratingDemo,c.rate])).digest('hex');
}
export function rangeKey(spec:z.infer<typeof selection>){
 const key=prefix+JSON.stringify({sources:[...spec.sources].sort(),reported:spec.reported});
 check(key.length<=1200,'Use fewer source programs.');
 return key;
}
export function resolveRange(key:string,cards:RangeSource[],market:Flight){
 check(key.startsWith(prefix),'Select a negotiated time range.');
 const spec=selection.safeParse(JSON.parse(key.slice(prefix.length)));
 check(spec.success&&rangeKey(spec.data)===key,'Check the time range sources.');
 const selected=spec.data.sources.map(token=>{
  const matches=cards.filter(c=>c.rangeToken===token);
  check(matches.length===1,'A source changed or is unavailable. Reload the market and review the programs.');
  return matches[0];
 });
 const info=summarizeRange(selected,market);
 const {reported}=spec.data;
 const audience=reported??info.average;
 check(Number.isSafeInteger(audience)&&audience>0,'Check the impressions per spot.');
 return {...info,audience,reported,key};
}
export type ResolvedRange=ReturnType<typeof resolveRange>;
export function checkRangeNote(range:ResolvedRange,note:string){
 check(!(range.gaps.length||range.reported!=null)||!!note.trim(),'Document the negotiated window and any supplied impression figure.');
}
export function rangeOffer(range:ResolvedRange,id:string){
 const {key,station,days,media,program,start,end,format,audience,average,gaps,reported,sources}=range;
 const evidence=sources.map(c=>({program:c.program,slot:c.slot,imps:c.quotedImpressionsPerSpot,
  row:c.researchRowId,source:c.sourceName,locator:c.locator}));
 const tiers=sources.filter(c=>c.tieredQuote!==false);
 const pricePeriod=tiers.length?{tieredQuote:true,quoteStart:tiers.map(c=>c.quoteStart).sort().at(-1),
  quoteEnd:tiers.map(c=>c.quoteEnd).sort()[0]}:undefined;
 return {id:'rotation:'+id,key,station,days,media,program,start,end,format,audience,average,gaps,reported,evidence,pricePeriod,
  rep:sources[0].rep,firm:sources[0].firm};
}
export function savedRanges(saved:{id:string;quote_key:string;media:string}[],cards:RangeSource[],m:Flight){
 const ranges:ReturnType<typeof rangeOffer>[]=[];
 let unavailable=0;
 for(const d of saved){
  if(!d.quote_key.startsWith(prefix))continue;
  try{
   const range=resolveRange(d.quote_key,cards,m);
   check(d.media===range.media,'The negotiation medium has changed.');
   ranges.push(rangeOffer(range,d.id));
  }catch(error){
   if(!(error instanceof InputError||error instanceof SyntaxError))throw error;
   unavailable++;
  }
 }
 return {ranges,unavailable};
}
export function rangeLine(offer:ReturnType<typeof rangeOffer>,marketId:string,rate:number):OrderLine{
 const {station,days,program,media,start,end,format,audience,id,average,reported,evidence}=offer;
 return {id:crypto.randomUUID(),marketId,station,days,program,media,start,end,format,audience,rate,
  amount:null,quantity:null,impressions:null,notes:'',noCharge:false,
  source:{id,researchRowId:id,kind:'broadcast',label:'Negotiated time range',facts:[
   {label:'Schedule',value:days},{label:'Program average',value:average,derived:true},
   {label:'Buyer supplied impressions',value:reported},
   ...evidence.map(e=>({label:'Source program',value:JSON.stringify(e)}))
  ]}};
}

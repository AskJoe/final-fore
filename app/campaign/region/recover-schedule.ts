import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {Conflict,InputError} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import {json} from '@/lib/http';
import {orderLineCharges} from '@/lib/orders/metrics';
import type {OrderRuntime} from '@/lib/orders/runtime';
import type {OrderDocument,RegionalOrder} from '@/lib/orders/store';
import {orderView,type Campaign} from './data';
import {draft,change} from './changes';

// A one-time restoration conflict. Never infer permission to replace a newer
// schedule from a stale revision alone. Pin both the restore event and the
// buyer's existing, timestamped approval. No credentials or browser identity.
const incident={
 campaign:'d4d1cf68-9534-4573-aa04-038badd64625',market:'epic3-kansas-city',
 order:'be9baef4-2173-42e2-9413-3bd084d39820',
 restoration:'923807cb-29cf-402e-82ad-07d86e63374f',revision:12,
 approval:'b5c66a80-aa87-45c5-bdea-61360ce233ed',at:'2026-12-30T19:49:31.823Z'
};
type Save=ReturnType<typeof draft.parse>;
const hold='Recovery copy saved privately. Keep this tab open. The shared order needs review.';
function requireMatch(ok:unknown):asserts ok {if(!ok)throw new Conflict(hold)}

// A digital-only base plus the buyer's complete broadcast schedule. A digital
// workbook reimport can have assigned a new ID to the same priced product.
export function rebaseSchedule(input:Save,base:OrderDocument,current:OrderDocument){
 const {lines:prior,...header}=base,{lines:live,...now}=current;
 requireMatch(isDeepStrictEqual(header,now)&&prior.every(l=>l.media==='Digital')&&
  input.removed.length===0&&input.lines.some(e=>e.media==='TV')&&input.lines.some(e=>e.media==='Radio'));
 const digital=live.filter(l=>l.media==='Digital');
 const remaining=new Set(digital.map(l=>l.id));
 const replaced=new Set(live.filter(l=>l.media!=='Digital').map(l=>l.id));
 requireMatch(replaced.size>0&&prior.length===digital.length);
 const lines=input.lines.map(e=>{
  if(e.media!=='Digital'){
   requireMatch(!e.lineId);
   if(e.restore&&replaced.delete(e.restore))return {...e,lineId:e.restore,restore:undefined};
   return e;
  }
  const original=prior.find(l=>l.id===e.lineId);
  requireMatch(original&&!e.weekly&&!e.restore&&orderLineCharges(original).due===e.total);
  const matches=digital.filter(l=>l.id===original.id||
   (original.station===l.station&&original.program===l.program&&original.start===l.start&&original.end===l.end));
  requireMatch(matches.length===1&&remaining.delete(matches[0].id)&&orderLineCharges(matches[0]).due===e.total);
  return {...e,lineId:matches[0].id};
 });
 requireMatch(remaining.size===0);
 return {...input,lines,removed:[...replaced]};
}

export async function recoverSchedule(ctx:OrderRuntime,c:Campaign,o:RegionalOrder,raw:{
 id:string;market:string;revision:number;action:string
}){
 const tab=raw.revision;
 if(c.id!==incident.campaign||raw.market!==incident.market||o.marketIds[0]!==raw.market||
  raw.id!==incident.order||raw.id!==o.id||o.currentIssue||o.issues.length||
  raw.action!=='save'||!Number.isSafeInteger(tab)||tab<1||tab>=o.revision)return;
 const scope={campaign_id:c.id,client_id:c.clientId,year:c.year,market_id:raw.market};
 const actor=ctx.user.id;
 const {data:editor}=await ctx.admin.from('ff_campaign_negotiations').select('id')
  .match({...scope,id:incident.approval,approved_by:actor,approved_at:incident.at}).maybeSingle().throwOnError();
 if(!editor)return;
 const input=draft.safeParse(raw);
 if(!input.success)throw new InputError('Keep this tab open. Check the order fields before retrying.');
 const payload=input.data;
 const digest=createHash('sha256').update(JSON.stringify([tab,payload])).digest('hex');
 // Write the entire retry before touching the shared order. Private regional
 // drafts are limited to 40 KB each. Insert a single atomic batch of parts.
 const key='order-recovery:'+o.id+':'+digest+':';
 const parts:Save['lines'][]=[[]];
 for(const line of payload.lines){
  const part=parts[parts.length-1];
  if(Buffer.byteLength(JSON.stringify([...part,line]))>16000)parts.push([line]);
  else part.push(line);
 }
 const records=parts.map((lines,index)=>({...scope,owner_key:actor,updated_by:actor,
  quote_key:key+index,version:1,draft:{tab,parts:parts.length,index,
   ...(index===0?{header:payload.header,removed:payload.removed}:{}),lines}}));
 const {error}=await ctx.admin.from('ff_regional_work').upsert(records,{
  onConflict:'campaign_id,client_id,year,market_id,owner_key,quote_key',ignoreDuplicates:true});
 if(error)throw new StorageError('Keep this tab open. The recovery copy could not be saved.');
 try{
  let request=payload;
  if(o.revision===incident.revision){
   const {data:events}=await ctx.admin.from('ff_order_events').select('id,revision,detail')
    .match({order_id:o.id,type:'saved'}).in('revision',[tab,o.revision]).throwOnError();
   const base=events?.find(e=>e.revision===tab)?.detail?.after;
   const restored=events?.find(e=>e.id===incident.restoration)?.detail?.after;
   requireMatch(base&&isDeepStrictEqual(restored,o.document));
   request=rebaseSchedule(payload,base,o.document);
  }else{
   // Only continue a save made by this same buyer and recovery sequence.
   // The receipt and event are committed together by ff_orders_command.
   const {data:event}=await ctx.admin.from('ff_order_events').select('created_at')
    .match({order_id:o.id,revision:o.revision,type:'saved',actor_id:actor}).maybeSingle().throwOnError();
   requireMatch(event);
   const {data:receipt}=await ctx.admin.from('ff_order_operations').select('operation_id')
    .match({actor_id:actor,result_id:o.id,action:'saveOrder',created_at:event.created_at})
    .like('operation_id','kc-recovery:'+o.revision+':%').maybeSingle().throwOnError();
   requireMatch(receipt);
   const [, ,counter,priorDigest]=receipt.operation_id.split(':');
   if(Number(counter)===tab+1&&priorDigest===digest){
    return json({...orderView(o),savedRevision:o.revision,revision:tab+1});
   }
   requireMatch(Number(counter)===tab);
  }
  const operationId=['kc-recovery',o.revision+1,tab+1,digest].join(':');
  return await change(ctx,o,request,{start:o.document.start,end:o.document.end},c,{operationId,tabRevision:tab});
 }catch(error){
  if(error instanceof InputError&&!/reload/i.test(error.message))
   throw new Conflict(hold+' '+error.message);
  throw new Conflict(hold);
 }
}

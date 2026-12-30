import {z} from 'zod/v4';
import {Conflict,check} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import type {OrderRuntime} from '@/lib/orders/runtime';
import type {Campaign} from './data';
import {catalogue,marketFor} from './negotiations';

const table='ff_regional_work';
const identity={market:z.string(),key:z.string().min(1).max(1200),version:z.number().int().nonnegative()};
const draft=z.object({value:z.string().max(64),note:z.string().max(5000),
 rateEdited:z.boolean(),baseVersion:z.number().int().nonnegative()}).strict();
const edit=z.discriminatedUnion('kind',[
 z.object({...identity,kind:z.literal('consider'),checked:z.boolean()}).strict(),
 z.object({...identity,kind:z.literal('draft'),draft:draft.nullable()}).strict()
]);
type Entry={quote_key:string;checked:boolean|null;draft:z.infer<typeof draft>|null;version:number};
function scope(c:Campaign,market:string){
 return {campaign_id:c.id,client_id:c.clientId,year:c.year,market_id:market};
}

export async function readWork(ctx:OrderRuntime,c:Campaign,market:string){
 marketFor(c,market);
 const rows:Entry[]=[];
 for(let offset=0;;offset+=500){
  const {data,error}=await ctx.admin.from(table).select('quote_key,checked,draft,version')
   .match(scope(c,market)).in('owner_key',['shared',ctx.user.id])
   .order('owner_key').order('quote_key').range(offset,offset+499);
  if(error)throw new StorageError('Could not load consideration checks and private drafts.');
  // Recovery snapshots are private order data, never negotiation cards.
  rows.push(...(data as Entry[]).filter(row=>!row.quote_key.startsWith('order-recovery:')));
  if(data.length<500)return rows;
 }
}

export async function saveWork(ctx:OrderRuntime,c:Campaign,raw:unknown,signal:AbortSignal){
 const parsed=edit.safeParse(raw);
 check(parsed.success,'Check the placement and draft fields.');
 const v=parsed.data,m=marketFor(c,v.market);
 check(!v.key.startsWith('order-recovery:'),'Choose a placement.');
 // A new key must identify a published placement in this campaign and market.
 // Updates can only touch a previously validated key in this same scope.
 if(v.version===0){
  const offers=await catalogue(ctx,c,m,signal);
  check([...offers.cards,...offers.unquoted,...offers.digital,...offers.ranges].some(o=>o.key===v.key),
   'This placement is unavailable in this market.');
 }
 const where={...scope(c,m.id),quote_key:v.key,owner_key:v.kind==='consider'?'shared':ctx.user.id};
 const values={...(v.kind==='consider'?{checked:v.checked}:{draft:v.draft}),
  updated_by:ctx.user.id,updated_at:new Date().toISOString(),version:v.version+1};
 const query=ctx.admin.from(table);
 const write=v.version===0?query.insert({...where,...values}):query.update(values).match({...where,version:v.version});
 const {data,error}=await write.select('version').maybeSingle();
 if(error&&error.code!=='23505')throw new StorageError('Could not save workbook changes.');
 if(!data)throw new Conflict('This selection or draft changed in another tab. Keep this tab open and compare copies.');
 return {version:data.version};
}

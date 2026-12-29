import type {SupabaseClient} from '@supabase/supabase-js';
import {z} from 'zod/v4';
import {StorageError} from '../store';

const cents=z.number().int().positive().max(100_000_000_000);
const count=z.number().int().nonnegative().max(1_000_000_000);
const text=z.string().trim().min(1).max(250);
const date=z.iso.date();
const spot=z.object({station:text,program:text,days:text,format:text,rate:cents});
const period=z.object({start:date,end:date});
const digital=period.extend({product:text,vendor:text,format:text,amount:cents,
  feeBasisPoints:z.number().int().min(0).max(10_000),impressions:count.nullable()});
const broadcastSchedule=z.object({
  days:z.array(z.number().int().min(0).max(6)).max(7),
  startMinute:z.number().int().min(0).max(1439).nullable(),
  endMinute:z.number().int().min(1).max(2879).nullable(),
});
const broadcastPlacement=broadcastSchedule.extend({media:z.enum(['TV','Radio']),station:text,program:text});
const schemas={
  'past-broadcast':spot.extend({media:z.enum(['TV','Radio']),quantity:count.optional(),impressions:count.optional(),
    cpmCents:cents.optional(),schedule:broadcastSchedule.optional()}),
  'past-broadcast-placement':broadcastPlacement,
  'past-digital':digital,
  'digital-quote':digital.extend({replacesLineId:text.optional()}),
  'broadcast-rate':period.extend({lineId:text,rate:cents}),
  'buying-policy':z.object({
    audience:text.optional(),ratingPeriod:text.optional(),ratingProvider:text.optional(),
    minimumRadioMinutes:count.optional(),minimumRadioSpotsPerWeek:count.optional(),
    allowedMedia:z.array(z.enum(['TV','Radio','Digital'])).min(1).optional(),
  }),
};
type Purpose=keyof typeof schemas;
export type BuyingPolicy=z.infer<typeof schemas['buying-policy']>;
export type VerifiedInput<K extends Purpose>={
  id:string; source_ref:string; verified_at:string; payload:z.infer<(typeof schemas)[K]>;
};
export type OrderInputScope={clientId:string;marketId:string;year:number};

export type PriorBroadcastRate=VerifiedInput<'past-broadcast'>['payload'];
export type PriorBroadcastPlacement=VerifiedInput<'past-broadcast-placement'>['payload'];

type ScopedInput<K extends Purpose>=VerifiedInput<K>&{market_id:string};

async function readVerifiedInputs<K extends Purpose>(
  db:SupabaseClient,clientId:string,year:number,markets:string|string[],kind:K,
) {
  const records:ScopedInput<K>[]=[];
  if (!markets.length) return {available:true,records};
  for(let offset=0;;offset+=500){
    const query=db.from('ff_verified_order_inputs').select('id,market_id,source_ref,verified_at,payload')
      .eq('client_id',clientId).eq('year',year).eq('kind',kind);
    const scoped=typeof markets==='string'?query.eq('market_id',markets):query.in('market_id',markets);
    const {data,error}=await scoped.order('id').range(offset,offset+499);
    if(error){
      if(error.code==='PGRST205'||error.code==='42P01')return {available:false,records:[] as ScopedInput<K>[]};
      throw new StorageError('Could not read verified order inputs.');
    }
    for(const record of data){
      const parsed=schemas[kind].safeParse(record.payload);
      if(!parsed.success)throw new StorageError('A verified order input has invalid fields.');
      const payload=parsed.data;
      if('start' in payload&&payload.start>payload.end)throw new StorageError('A verified quote has invalid dates.');
      records.push({...record,payload} as ScopedInput<K>);
    }
    if(data.length<500)return {available:true,records};
  }
}

export async function verifiedInputs<K extends Purpose>(db:SupabaseClient,scope:OrderInputScope,kind:K) {
  const {records,available}=await readVerifiedInputs(db,scope.clientId,scope.year,scope.marketId,kind);
  return {available,records:records.map(({market_id:_,...record})=>record)};
}

export async function verifiedBroadcastHistory(db:SupabaseClient,clientId:string,year:number,marketIds:string[]) {
  const {records,available}=await readVerifiedInputs(db,clientId,year,marketIds,'past-broadcast');
  if(!available)throw new StorageError('Verified prior-year broadcast rates are unavailable.');
  const history=new Map<string,VerifiedInput<'past-broadcast'>[]>();
  for(const {market_id,...record} of records){
    const rates=history.get(market_id)??[];
    rates.push(record);
    history.set(market_id,rates);
  }
  return history;
}

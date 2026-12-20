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
  'digital-quote':digital,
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

export async function verifiedInputs<K extends Purpose>(db:SupabaseClient,scope:OrderInputScope,kind:K) {
  const records:VerifiedInput<K>[]=[];
  for(let offset=0;;offset+=500){
    const {data,error}=await db.from('ff_verified_order_inputs').select('id,source_ref,verified_at,payload')
      .eq('client_id',scope.clientId).eq('market_id',scope.marketId).eq('year',scope.year)
      .eq('kind',kind).order('id').range(offset,offset+499);
    if(error){
      if(error.code==='PGRST205'||error.code==='42P01')return {available:false,records:[] as VerifiedInput<K>[]};
      throw new StorageError('Could not read verified order inputs.');
    }
    for(const record of data){
      const parsed=schemas[kind].safeParse(record.payload);
      if(!parsed.success)throw new StorageError('A verified order input has invalid fields.');
      const payload=parsed.data;
      if('start' in payload&&payload.start>payload.end)throw new StorageError('A verified quote has invalid dates.');
      records.push({...record,payload} as VerifiedInput<K>);
    }
    if(data.length<500)return {available:true,records};
  }
}

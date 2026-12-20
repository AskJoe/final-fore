import type {SupabaseClient} from '@supabase/supabase-js';
import {StorageError} from '../store';
import {broadcastSlotCatalogSchema,broadcastSlotIdentities} from './broadcast-slot-identities';
import type {VerifiedInput} from './verified-inputs';

type Scope={clientId:string;marketId:string};

export async function readBroadcastSlotCatalog(db:SupabaseClient,scope:Scope) {
  const {data,error}=await db.rpc('ff_broadcast_slot_catalog',{p_client:scope.clientId,p_market:scope.marketId});
  if(error?.code==='PGRST202'||error?.code==='42883')return null;
  if(error)throw new StorageError('Unable to read the broadcast slot catalog.');
  if(data==null)return null;
  const catalog=broadcastSlotCatalogSchema.safeParse(data);
  if(!catalog.success)throw new StorageError('A broadcast slot publication has invalid fields.');
  return catalog.data;
}

export async function readBroadcastSlotIdentities(db:SupabaseClient,scope:Scope,history:VerifiedInput<'past-broadcast'>[]=[],
  placements:VerifiedInput<'past-broadcast-placement'>[]=[]) {
  const catalog=await readBroadcastSlotCatalog(db,scope);
  return catalog?broadcastSlotIdentities(catalog,history,placements):null;
}

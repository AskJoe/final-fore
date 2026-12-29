import {check} from '@/lib/domain/types';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {orderView, readMarket, type Campaign} from './data';
import {catalogue, decisions, marketFor, marketInputs} from './negotiations';
import {scheduleLinks} from './schedule-links';
import {publishedFields} from './negotiation-fields';
import {readWork} from './work-state';

// One authenticated request for the active market or a small background batch.
// Nothing is cached across users or requests. Negotiations never reads orders.
export async function loadMarkets(ctx:OrderRuntime,c:Campaign,query:URLSearchParams,signal:AbortSignal){
 const ids=query.getAll('market'),mode=query.get('bundle');
 check(mode==='offers'||mode==='schedule'||mode==='both','Choose a valid market view.');
 check(ids.length>0&&ids.length<=3&&new Set(ids).size===ids.length,'Choose up to three distinct markets.');
 const markets=ids.map(id=>marketFor(c,id));
 const directory=mode==='schedule'?undefined:ctx.share.directory();
 const fields=directory?publishedFields(c,markets):undefined;
 return Promise.all(markets.map(async m=>{
  const inputs=directory?marketInputs(ctx,c,m,directory):undefined;
  const offers=inputs&&Promise.all([catalogue(ctx,c,m,signal,inputs,fields),inputs.saved,readWork(ctx,c,m.id)])
   .then(([quotes,saved,work])=>({...quotes,saved,work}));
  async function snapshot(){
   if(!m.orderId)return {id:m.id,ambiguous:m.ambiguous};
   const order=await readMarket(ctx,c,m.id);
   return {id:m.id,orderId:order.id,...orderView(order),links:await scheduleLinks(ctx,c,order,inputs)};
  }
  const [quotes,order]=await Promise.all([offers,mode==='offers'?undefined:snapshot()]);
  return {id:m.id,quotes,order};
 }));
}

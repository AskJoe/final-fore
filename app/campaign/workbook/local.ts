import {headers} from 'next/headers';
import {notFound} from 'next/navigation';
import {requireMember} from '@/lib/access';
import {ordersAdmin} from '@/lib/orders/runtime';
export function isLocal(host:string|null){
 return process.env.NODE_ENV==='development'&&process.env.FINAL_FORE_TEST_BUILD==='1'&&process.env.NEXT_PUBLIC_SUPABASE_URL==='http://127.0.0.1:54321'&&/^127\.0\.0\.1:\d+$/.test(host??'');
}
export async function database(){
 if(!isLocal((await headers()).get('host')))notFound();
 await requireMember();
 return ordersAdmin();
}

export function hosted(host:string|null){
 return host==='my.finalforemedia.com'&&process.env.NODE_ENV==='production'&&
  process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith('https://')===true;
}

export async function marketOrderId(market:string){
 const {marketOrderKey}=await import('@/lib/orders/market-order');
 const {data}=await ordersAdmin().from('ff_order_drafts').select('id').eq('client_id','epic3')
  .eq('workflow','broadcast').eq('year',2027).eq('origin_key',marketOrderKey('epic3',2027,market)).single().throwOnError();
 return String(data!.id);
}

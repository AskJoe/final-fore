import {headers} from 'next/headers';
import {notFound} from 'next/navigation';
import {requireMember} from '@/lib/access';
import {ordersAdmin} from '@/lib/orders/runtime';
function usesLocalSupabase(host:string|null){
 return process.env.NEXT_PUBLIC_SUPABASE_URL==='http://127.0.0.1:54321'&&/^127\.0\.0\.1:\d+$/.test(host??'');
}

export function isLocal(host:string|null){
 return process.env.NODE_ENV==='development'&&process.env.FINAL_FORE_TEST_BUILD==='1'&&usesLocalSupabase(host);
}
export async function database(){
 if(!isLocal((await headers()).get('host')))notFound();
 await requireMember();
 return ordersAdmin();
}

function hosted(host:string|null){
 return host==='my.finalforemedia.com'&&process.env.NODE_ENV==='production'&&
  process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith('https://')===true;
}

export function usesMarketOrderWorkbook(host:string|null){
 return hosted(host)||(process.env.FINAL_FORE_TEST_BUILD!=='1'&&usesLocalSupabase(host));
}

export function workbookHeatMapEnabled(){
 return process.env.FINAL_FORE_WORKBOOK_HEAT_MAP!=='0';
}

export async function marketOrderId(market:string,clientId:string,year:number){
 const {marketOrderKey}=await import('@/lib/orders/market-order');
 const {data}=await ordersAdmin().from('ff_order_drafts').select('id').eq('client_id',clientId)
  .eq('workflow','broadcast').eq('year',year).eq('origin_key',marketOrderKey(clientId,year,market)).single().throwOnError();
 return String(data!.id);
}

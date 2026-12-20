'use server';
import {requireMember} from '@/lib/access';
import {acceptRadioEstimate} from '@/lib/orders/ratings-review';
import {stationBooks} from '@/lib/orders/station-books';
import {orderStore,cleanOrderDocument} from '@/lib/orders/store';
import {editedDocument,orderMarket,pilot} from './order';
import {headers} from 'next/headers';
import {pilotCampaign,hostedMarket} from './hosted';
import {ordersAdmin} from '@/lib/orders/runtime';
import {changeMarket} from './order';
import {database,marketOrderId,usesMarketOrderWorkbook} from './local';
import {model,validate,type Edits} from './model';
export async function save(campaign:string,market:string,revision:number,edits:Edits){
 if(usesMarketOrderWorkbook((await headers()).get('host'))){
  const {user,supabase}=await requireMember();
  if(campaign!==pilotCampaign)return 'This market uses the regular order editor.';
  const {data}=await supabase.from('ff_records').select('payload').eq('id','campaign:'+campaign).single().throwOnError();
  if(!data?.payload.markets.some((row:{marketId:string})=>row.marketId===market))return 'Unknown market.';
  const orders=orderStore(ordersAdmin()),o=await orders.readOrder(await marketOrderId(market));
  if(!data||!o||o.marketIds[0]!==market||revision!==o.revision)return 'The order changed. Reload before editing.';
  if(o.currentIssue)return 'Finalized orders are read-only.';
  const document=changeMarket(hostedMarket(data.payload,o),o,revision,edits);
  const saved=await orders.command(user.id,'saveOrder',{operationId:crypto.randomUUID(),id:o.id,expectedRevision:revision,document});
  return hostedMarket(data.payload,saved);
 }
 const db=await database();
 const key={campaign_id:campaign,market_id:market};
 if(market==='epic3-austin'){
  const {data:s}=await db.from('ff_local_market_sheets').select('*').match(key).single();
  if(!s||!pilot(s))return 'Check the Austin campaign.';
  const orders=orderStore(db),o=await orders.readOrder(s.order_id);
  if(!o||o.revision!==revision)return 'Order changed. Reload before saving.';
  if(o.currentIssue)return 'Finalized orders are read-only.';
  const document=editedDocument(s,o,revision,edits);
  const {user}=await requireMember();
  const saved=await orders.command(user.id,'saveOrder',{operationId:crypto.randomUUID(),id:o.id,expectedRevision:revision,document});
  return orderMarket(s,saved);
 }
 const match={...key,revision};
 const {data}=await db.from('ff_local_market_sheets').select('*').match(match).maybeSingle();
 if(!data)return 'A newer revision may exist. Reload before saving.';
 if(!validate(model(data),edits))return 'Check the amounts and weekly spot counts.';
 const result=await db.from('ff_local_market_sheets').update({revision:revision+1,edits}).match(match).select('revision').single();
 return result.error?'Save failed. Check for another revision.':'';
}

export async function acceptEstimate(campaign:string,market:string,revision:number,lineId:string,
 expected:{imps:number;basis:string;hours:string}){
 const {user,supabase}=await requireMember();
 if(!usesMarketOrderWorkbook((await headers()).get('host'))||campaign!==pilotCampaign)throw Error('Invalid campaign.');
 const {data}=await supabase.from('ff_records').select('payload').eq('id','campaign:'+campaign).single().throwOnError();
 if(!data?.payload.markets.some((row:{marketId:string})=>row.marketId===market))throw Error('Unknown market.');
 const db=ordersAdmin(),orders=orderStore(db),o=await orders.readOrder(await marketOrderId(market));
 if(!o||o.currentIssue||o.revision!==revision||o.marketIds[0]!==market)throw Error('Reload this order.');
 hostedMarket(data.payload,o);
 const line=o.document.lines.find(l=>l.id===lineId);
 if(!line||line.media!=='Radio')throw Error('Invalid radio line.');
 const rows=await stationBooks(db,market,[line.station.split('-')[0]]);
 const updated=acceptRadioEstimate(line,o.year,rows,expected);
 const document=cleanOrderDocument({...o.document,lines:o.document.lines.map(l=>l===line?updated:l)},o);
 const result=await orders.command(user.id,'saveOrder',{operationId:crypto.randomUUID(),id:o.id,expectedRevision:revision,document});
 const saved=await orders.readOrder(o.id);
 if(!saved||saved.revision!==result.revision||saved.document.lines.find(l=>l.id===lineId)?.impressions!==expected.imps)
  throw Error('Reload to verify the saved order.');
 return hostedMarket(data.payload,saved);
}

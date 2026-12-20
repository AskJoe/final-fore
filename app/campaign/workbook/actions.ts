'use server';
import {requireMember} from '@/lib/access';
import {checkBuyingPolicy,publishedBroadcastQuotes,publishedSpotRate,verifyChangedOrderInputs} from '@/lib/orders/quote-check';
import {Service} from '@/lib/service';
import {SupabaseStore} from '@/lib/store';
import {assignmentCount,broadcastChangeSchema,canSaveBroadcastSchedule,weeklyAssignmentCounts,type BroadcastChange} from '@/lib/orders/spot-assignments';
import {calculatedOrderCpm} from '@/lib/orders/metrics';
import {loadBuyingPolicy} from '@/lib/orders/order-policy';
import {verifiedInputs} from '@/lib/orders/verified-inputs';
import {orderTime} from '@/lib/orders/order-time';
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
  const admin=ordersAdmin(),orders=orderStore(admin),o=await orders.readOrder(await marketOrderId(market,data.payload.clientId,data.payload.year));
  if(!data||!o||o.marketIds[0]!==market||revision!==o.revision)return 'The order changed. Reload before editing.';
  if(o.currentIssue)return 'Finalized orders are read-only.';
  const document=changeMarket(hostedMarket(data.payload,o),o,revision,edits);
  await verifyChangedOrderInputs(admin,supabase,(await new Service(new SupabaseStore(supabase)).directory()).data,o,document,o.document,market=>loadBuyingPolicy(admin,market).then(result=>result.effective));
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
 const db=ordersAdmin(),orders=orderStore(db),o=await orders.readOrder(await marketOrderId(market,data.payload.clientId,data.payload.year));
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

const dayMs=86_400_000;
const datePlus=(date:string,days:number)=>new Date(Date.parse(date)+days*dayMs).toISOString().slice(0,10);
const weekday=(date:string)=>(new Date(date).getUTCDay()+6)%7;
const monday=(date:string)=>datePlus(date,-weekday(date));

export async function saveBroadcastChange(campaign:string,market:string,revision:number,input:BroadcastChange){
 if(!usesMarketOrderWorkbook((await headers()).get('host'))||campaign!==pilotCampaign)
  return 'Open the saved market order to make this change.';
 const parsed=broadcastChangeSchema.safeParse(input);
 if(!parsed.success)return 'Check the spot counts and dates.';
 const change=parsed.data;
 const {user,supabase}=await requireMember(),db=ordersAdmin(),orders=orderStore(db);
 const {data}=await supabase.from('ff_records').select('payload').eq('id','campaign:'+campaign).single().throwOnError();
 const plan=data?.payload;
 if(!plan?.markets.some((entry:{marketId:string})=>entry.marketId===market))return 'Unknown market.';
 const order=await orders.readOrder(await marketOrderId(market,plan.clientId,plan.year));
 if(!order||order.currentIssue||order.revision!==revision||order.marketIds[0]!==market)
  return 'The saved order changed or was finalized. Reload before editing.';
 hostedMarket(plan,order);
 const scope={clientId:order.clientId,marketId:market,year:order.year};
 let line;
 if(change.kind==='add'){
  const {data:directory}=await new Service(new SupabaseStore(supabase)).directory();
  const quotes=await publishedBroadcastQuotes(supabase,directory,scope,change.media,change.rowId);
  const matches=quotes.filter(quote=>quote.start===change.start&&quote.end===change.end&&publishedSpotRate(quote)===change.rate);
  if(matches.length!==1)return 'The database has no unambiguous per-spot quote for this rate and flight.';
  const quote=matches[0];
  if(order.document.lines.some(item=>item.source?.researchRowId===quote.source?.researchRowId&&
     item.media===quote.media&&item.start<=quote.end&&item.end>=quote.start))
   return 'This quote period is already on the order. Edit its schedule there.';
  const start=order.document.start>quote.start?order.document.start:quote.start;
  const end=order.document.end&&order.document.end<quote.end?order.document.end:quote.end;
  if(start>end||change.spots.pending||!assignmentCount(change.spots))
   return 'Choose spots within the saved order and quote flight.';
  line={...quote,id:crypto.randomUUID(),start,end,amount:null,quantity:null,impressions:null};
 }else line=order.document.lines.find(item=>item.id===change.lineId);
 if(!line||!canSaveBroadcastSchedule(line))return 'This line needs verified per-spot pricing in the saved order.';
 const start=line.start||order.document.start,end=line.end||order.document.end;
 if(!start||!end)return 'The saved placement is missing verified flight dates.';
 const next={...line,amount:null,calculatedCpm:null as number|null};

 if(change.kind==='rate'){
  const {records}=await verifiedInputs(db,scope,'broadcast-rate');
  const matches=records.filter(({payload})=>payload.lineId===line.id&&payload.start<=start&&payload.end>=end);
  if(!matches.length||matches.some(({payload})=>payload.rate!==change.rate))
   return 'The order database has no unambiguous verified negotiated rate for this placement and flight.';
  next.rate=change.rate;
  next.rateApproval={recordId:matches[0].id,originalRate:line.rateApproval?.originalRate??line.rate!,rate:change.rate};
 }else{
  const sourceSchedule=line.source?.facts?.find(fact=>fact.label==='Schedule'||fact.label==='Daypart')?.value;
  const {days}=orderTime(line.days,typeof sourceSchedule==='string'?sourceSchedule:'',line.program);
  if(!days.length)return 'The saved placement is missing verified run days.';
  const {spots}=change;
  const eligible=(date:string)=>date>=start&&date<=end&&days.includes(weekday(date));
  const weeks=Object.keys(spots.weekly);
  if(Object.keys(spots.dated).some(date=>!eligible(date))||
     weeks.some(date=>!days.some(day=>eligible(datePlus(date,day)))))
   return 'Use only the run days and dates covered by this saved placement.';
  const totals=weeklyAssignmentCounts(spots);
  const {effective:policy}=await loadBuyingPolicy(db,scope);
  const total=assignmentCount(spots);
  const count=Math.floor((Date.parse(end)-Date.parse(monday(start)))/(dayMs*7))+1;
  if(count>53||total>1_000_000_000)return 'This placement exceeds the supported schedule range.';
  const weekly=Array.from({length:count},(_,index)=>totals[datePlus(monday(start),index*7)]??0);
  next.spotAssignments=spots;
  next.quantity=total;
  if(total>0){
   try{checkBuyingPolicy(policy,next,Object.values(totals))}
   catch(error){return error instanceof Error?error.message:'Check the app buying policy.'}
  }
  next.impressions=line.quantity===total?line.impressions:line.audience==null?null:line.audience*total;
  next.weeks=weekly.filter(Boolean).length;
  next.spotsPerDay=null;
  next.spotsPerWeek=weekly.length&&weekly[0]>0&&weekly.every(count=>count===weekly[0])?weekly[0]:null;
  next.workbook={vendor:'',internalNotes:'',terms:'',fixedCPM:null,...next.workbook,weekly:weekly.join(' ')};
 }
 next.calculatedCpm=calculatedOrderCpm(next);
 const validated=cleanOrderDocument({...order.document,lines:[next]},order).lines[0];
 const lines=change.kind==='add'?[...order.document.lines,validated]:order.document.lines.map(item=>item.id===line.id?validated:item);
 const document={...order.document,lines};
 const saved=await orders.command(user.id,'saveOrder',{operationId:crypto.randomUUID(),id:order.id,expectedRevision:revision,document});
 return hostedMarket(plan,saved);
}

import {check,Conflict} from '@/lib/domain/types';
import {marketOrderKey,isMarketOrder} from '@/lib/orders/market-order';
import {weeklyAssignmentCounts} from '@/lib/orders/spot-assignments';
import {calculatedOrderCpm,orderLineCharges} from '@/lib/orders/metrics';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {verifiedDigitalResearch} from '@/lib/orders/sources';
import type {OrderDetail,OrderLine} from '@/lib/orders/store';
import {verifiedInputs} from '@/lib/orders/verified-inputs';
import {marketTitle} from '../workbook/hosted';

type Market={marketId:string;region:string;start?:string;end?:string;override?:number|null;channels?:{r3?:number};sharedBudgetMarketId?:string};
type Plan={id:string;name:string;workflow:string;clientId:string;year:number;budget:number|null;start:string;end:string;markets:Market[];regions?:Record<string,{start:string;end:string}>};

export async function campaign(ctx:OrderRuntime,id:string|null,withOrders=false){
 const plans=(await ctx.directoryStore.list('campaign')).map(row=>row.payload as Plan).filter(p=>p.workflow==='broadcast');
 const plan=plans.find(p=>p.id===id);
 check(plan,'Select an active campaign from Campaigns.');
 const owners=withOrders?plans.filter(p=>p.clientId===plan.clientId&&p.year===plan.year).flatMap(p=>p.markets.map(m=>m.marketId)):[];
 const keys=withOrders?plan.markets.map(m=>marketOrderKey(plan.clientId,plan.year,m.marketId)):[];
 const result=withOrders&&keys.length?await ctx.admin.from('ff_order_drafts').select('id,origin_key')
   .eq('client_id',plan.clientId).eq('year',plan.year).eq('workflow','broadcast').in('origin_key',keys).throwOnError():null;
 const grouped=plan.markets.some(m=>m.region);
 const markets=plan.markets.map((m,i)=>{
  const region=plan.regions?.[m.region],id=m.marketId;
  const matches=result?.data?.filter(row=>row.origin_key===keys[i])??[];
  const ambiguous=withOrders&&(matches.length>1||owners.filter(key=>key===id).length!==1);
  const budget=m.sharedBudgetMarketId?null:m.override??null,reserve=m.sharedBudgetMarketId?null:m.channels?.r3??null;
  return {id,title:marketTitle(id),region:m.region||(grouped?'Unassigned':'All markets'),budget,reserve,
   available:budget!=null&&reserve!=null?budget-reserve:null,shared:m.sharedBudgetMarketId?marketTitle(m.sharedBudgetMarketId):'',
   start:m.start||region?.start||plan.start,end:m.end||region?.end||plan.end,
   orderId:ambiguous?null:matches[0]?.id as string|undefined,ambiguous};
 }).sort((a,b)=>a.title.localeCompare(b.title));
 return {id:plan.id,name:plan.name,clientId:plan.clientId,year:plan.year,budget:plan.budget,start:plan.start,end:plan.end,markets};
}
export type Campaign=Awaited<ReturnType<typeof campaign>>;
export async function readMarket(ctx:OrderRuntime,c:Campaign,id:string){
 const market=c.markets.find(m=>m.id===id);
 check(market?.orderId&&!market.ambiguous,'This market needs a unique saved order.');
 const o=await ctx.orders.readOrder(market.orderId);
 if(!o||o.clientId!==c.clientId||o.year!==c.year||o.workflow!=='broadcast'||!isMarketOrder(o)||
    o.marketIds[0]!==id||o.document.lines.some(l=>l.marketId!==id)||new Set(o.document.lines.map(l=>l.id)).size!==o.document.lines.length)
  throw new Conflict('Order ownership could not be verified.');
 return o;
}
export function nextNumber(order:OrderDetail){
 const last=order.issues.slice().sort((a,b)=>b.revision-a.revision)[0];
 if(!last||order.currentIssue)return order.document.number;
 const suffix=/-V(\d+)$/.exec(last.number);
 return last.number.replace(/-V\d+$/,'')+'-V'+(Number(suffix?.[1]??0)+1);
}
export function placement(l:OrderLine){
 const charges=orderLineCharges(l);
 return {id:l.id,media:l.media,station:l.station,program:l.program,days:l.days,format:l.format,start:l.start,end:l.end,
  assignments:l.spotAssignments?weeklyAssignmentCounts(l.spotAssignments):undefined,
  pendingSpots:l.spotAssignments?.pending,spotsPerDay:l.spotsPerDay,
  printFacts:l.source?.facts?.filter(f=>/^(?:(?:show|program)(?: name| title)?|schedule|daypart|genre|station format)$/i.test(f.label))
    .map(({label,value})=>({label,value})),
  gross:l.feeBasisPoints==null?charges.due:null,
  net:l.feeBasisPoints!=null?charges.media:charges.due==null?null:Math.round(charges.due*85/100),
  count:l.quantity,rate:l.rate,total:charges.due,fee:charges.fee,cap:l.inclusiveCapCents,bp:l.feeBasisPoints,amount:charges.media,
  imps:l.impressions,audience:l.audience??null,originalCpm:calculatedOrderCpm(l),weekly:l.workbook?.weekly,
  weeks:l.weeks,spotsPerWeek:l.spotsPerWeek,notes:l.notes||l.workbook?.internalNotes,vendor:l.workbook?.vendor,
  terms:l.workbook?.terms,pattern:l.media==='Digital'?l.format:l.workbook?.approved?.schedule,
  negotiation:l.negotiation,approved:l.rateApproval?.rate,source:l.source?.label,sourceId:l.source?.id,researchRowId:l.source?.researchRowId,locator:l.source?.locator};
}
// A removed placement is read from the same order's saved history, never from a client-supplied copy.
export function removedPlacements(order:OrderDetail){
 const seen=new Set(order.document.lines.map(l=>l.id)),removed:OrderLine[]=[];
 for(const event of (order.history??[]).filter(e=>e.type==='saved').sort((a,b)=>b.revision-a.revision)){
  const prior=event.detail.before as OrderDetail['document']|undefined;
  const after=event.detail.after as OrderDetail['document']|undefined;
  if(!prior?.lines||!after?.lines)continue;
  if(after.lines.length&&!after.lines.some(l=>prior.lines.some(p=>p.id===l.id)))break;
  for(const l of prior.lines){
   if(l.marketId!==order.marketIds[0]||seen.has(l.id)||after.lines.some(n=>n.id===l.id))continue;
   seen.add(l.id);
   removed.push(l);
  }
 }
 return removed;
}
export function orderView(order:OrderDetail){
 const {lines,...header}=order.document;
 return {revision:order.revision,header,number:nextNumber(order),locked:!!order.currentIssue,issueId:order.currentIssue?.id,
  sent:order.currentIssue?.sent,issues:order.issues.map(i=>({id:i.id,number:i.number,at:i.issuedAt,version:i.revision,sent:i.sent})),
  placements:lines.map(placement),removed:removedPlacements(order).map(placement)};
}
export async function digitalQuotes(ctx:OrderRuntime,scope:{clientId:string;marketId:string;year:number}){
 const {records}=await verifiedInputs(ctx.admin,scope,'digital-quote');
 return records.flatMap(record=>verifiedDigitalResearch([record],{...scope,sheet:'digital',workflow:'broadcast',page:1,q:''},true)
  .rows.flatMap(row=>row.line?[{line:row.line,firm:row.firm}]:[]));
}

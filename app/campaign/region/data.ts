import {check,Conflict} from '@/lib/domain/types';
import {marketOrderKey,isMarketOrder} from '@/lib/orders/market-order';
import {weeklyAssignmentCounts} from '@/lib/orders/spot-assignments';
import {calculatedOrderCpm,orderLineCharges} from '@/lib/orders/metrics';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {verifiedDigitalResearch} from '@/lib/orders/sources';
import {clientContentProblems,type OrderLine,type RegionalOrder} from '@/lib/orders/store';
import {verifiedInputs} from '@/lib/orders/verified-inputs';
import {marketTitle,pilotCampaign} from '../workbook/hosted';
import {displayEstimate} from './core-display';
import {withRadioGenre} from '@/lib/orders/radio-display';
import {deliveryBasis} from '@/lib/orders/broadcast-delivery';
import {savedRadioSplit} from '@/lib/orders/client-radio';
import {pricePeriod} from './flight-edit';
import {proposedNumber,workingNumber} from '@/lib/orders/client-version';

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
 return {id:plan.id,name:plan.name,clientId:plan.clientId,year:plan.year,budget:plan.budget,start:plan.start,end:plan.end,markets,
  budgetFeeReview:plan.id===pilotCampaign};
}
export type Campaign=Awaited<ReturnType<typeof campaign>>;
export async function readMarket(ctx:OrderRuntime,c:Campaign,id:string){
 const market=c.markets.find(m=>m.id===id);
 check(market?.orderId&&!market.ambiguous,'This market needs a unique saved order.');
 const o=await ctx.orders.readRegionalOrder(market.orderId);
 if(!o||o.clientId!==c.clientId||o.year!==c.year||o.workflow!=='broadcast'||!isMarketOrder(o)||
    o.marketIds[0]!==id||o.document.lines.some(l=>l.marketId!==id)||new Set(o.document.lines.map(l=>l.id)).size!==o.document.lines.length)
  throw new Conflict('Order ownership could not be verified.');
 return o;
}
export function placement(l:OrderLine){
 const charges=orderLineCharges(l);
 return {id:l.id,media:l.media,station:l.station,program:l.program,days:l.days,format:l.format,start:l.start,end:l.end,
  assignments:l.spotAssignments?weeklyAssignmentCounts(l.spotAssignments):undefined,
  pendingSpots:l.spotAssignments?.pending,spotsPerDay:l.spotsPerDay,
  radioSplit:savedRadioSplit(l)??null,
  pricePeriod:pricePeriod(l.source?.facts),
  printFacts:withRadioGenre(l).source?.facts?.filter(f=>/^(?:(?:show|program)(?: name| title)?|schedule|daypart|genre|station format|network|network affiliation|affiliation|affiliate)$/i.test(f.label))
    .map(({label,value})=>({label,value})),
  gross:l.feeBasisPoints==null?charges.due:null,
  net:l.feeBasisPoints!=null?charges.media:charges.due==null?null:Math.round(charges.due*85/100),
  count:l.quantity,rate:l.rate,total:charges.due,fee:charges.fee,cap:l.inclusiveCapCents,bp:l.feeBasisPoints,feeBasis:l.feeBasis,amount:charges.media,
  imps:l.impressions,impressionBasis:deliveryBasis(l),audience:l.audience??null,originalCpm:calculatedOrderCpm(l),weekly:l.workbook?.weekly,
  weeks:l.weeks,spotsPerWeek:l.spotsPerWeek,notes:l.notes||l.workbook?.internalNotes,vendor:l.workbook?.vendor,
  terms:l.workbook?.terms,pattern:l.media==='Digital'?l.format:l.workbook?.approved?.schedule,
  negotiation:l.negotiation,approved:l.rateApproval?.rate,source:l.source?.label,sourceId:l.source?.id,researchRowId:l.source?.researchRowId,locator:l.source?.locator};
}
export function orderView(order:RegionalOrder){
 const {lines,...header}=order.document;
 header.number=workingNumber(order);
 return {revision:order.revision,header,number:header.number,proposedNumber:proposedNumber(order),locked:!!order.currentIssue,issueId:order.currentIssue?.id,
  sent:order.currentIssue?.sent,issues:order.issues.map(i=>({id:i.id,number:i.number,at:i.issuedAt,version:i.revision,sent:i.sent})),
  issueProblems:clientContentProblems(order.document),displayEstimate:lines.map(displayEstimate).find(Boolean),
  placements:lines.map(placement),removed:order.removed.map(placement)};
}
export async function digitalQuotes(ctx:OrderRuntime,scope:{clientId:string;marketId:string;year:number}){
 const {records}=await verifiedInputs(ctx.admin,scope,'digital-quote');
 return records.flatMap(record=>verifiedDigitalResearch([record],{...scope,sheet:'digital',workflow:'broadcast',page:1,q:''},true)
 .rows.flatMap(row=>row.line?[{line:row.line,firm:row.firm,replacesLineId:record.payload.replacesLineId}]:[]));
}

import {check} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import {calculatedOrderCpm,orderLineCharges,splitInclusiveBudget} from '@/lib/orders/metrics';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {cleanOrderDocument,orderTotal,type OrderDocument,type RegionalOrder} from '@/lib/orders/store';
import {pilotCampaign} from '../workbook/hosted';
import {orderView,type Campaign} from './data';

export function projectBudgetFees(document:OrderDocument) {
 let count=0,oldFee=0,newFee=0;
 const lines=document.lines.map(line=>{
  if(line.media!=='Digital'||line.noCharge||line.feeBasisPoints!==1500||line.feeBasis!=='client-budget')return line;
  const {due,fee}=orderLineCharges(line);
  check(due!==null&&due>0&&fee!==null,'Price the existing digital placement before converting its fee.');
  // Split the fixed total at full precision so rounding never changes a placement budget.
  const split=splitInclusiveBudget(due,line.feeBasisPoints);
  // Retain contracted delivery on other placements. The approved in-house buys have fixed net CPMs.
  const cpm=line.station==='In-house'?(line.program==='YouTube Video'?500:
   line.program==='YouTube TV - Live Sports'?5500:null):null;
  const next={...line,amount:split.base,inclusiveCapCents:due,
   impressions:cpm===null?line.impressions:Math.round(split.base*1000/cpm)};
  delete next.feeBasis;
  check(orderLineCharges(next).due===due,'The fee conversion must preserve the placement budget.');
  count++;oldFee+=fee;newFee+=split.fee;
  return {...next,calculatedCpm:calculatedOrderCpm(next)};
 });
 return {document:{...document,lines},count,oldFee,newFee};
}

export async function reviewBudgetFees(ctx:OrderRuntime,c:Campaign) {
 check(c.id===pilotCampaign,'This fee update is for Weed Man 2027.');
 const markets=c.markets.filter(m=>m.orderId&&!m.ambiguous);
 const ids=markets.map(m=>m.orderId!);
 const [drafts,issues]=await Promise.all([
  ctx.admin.from('ff_order_drafts').select('id,revision,document,market_ids').in('id',ids),
  ctx.admin.from('ff_order_issues').select('order_id,revision').in('order_id',ids),
 ]);
 if(drafts.error||issues.error)throw new StorageError('Could not review the campaign fee totals.');
 const byId=new Map(drafts.data.map(d=>[d.id,d]));
 return markets.flatMap(m=>{
  const d=byId.get(m.orderId!);
  check(d?.market_ids?.length===1&&d.market_ids[0]===m.id,'Reload to verify the saved market order.');
  const {count,oldFee,newFee}=projectBudgetFees(d.document);
  if(!count)return [];
  const locked=issues.data.some(i=>i.order_id===d.id&&i.revision===d.revision);
  return [{id:m.id,title:m.title,region:m.region,orderId:d.id,revision:d.revision,count,oldFee,newFee,
   total:orderTotal(d.document),locked}];
 });
}

export async function applyBudgetFees(ctx:OrderRuntime,c:Campaign,order:RegionalOrder) {
 check(c.id===pilotCampaign,'This fee update is for Weed Man 2027.');
 const result=projectBudgetFees(order.document);
 if(!result.count)return orderView(order);
 cleanOrderDocument(result.document,order);
 const saved=await ctx.orders.saveRegionalOrder(ctx.user.id,{operationId:crypto.randomUUID(),id:order.id,
  expectedRevision:order.revision,document:result.document});
 return orderView(saved);
}

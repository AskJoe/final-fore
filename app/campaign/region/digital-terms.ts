import {z} from 'zod/v4';
import {check} from '@/lib/domain/types';
import {calculatedOrderCpm,orderLineCharges,orderMediaTotals} from '@/lib/orders/metrics';
import {loadBuyingPolicy} from '@/lib/orders/order-policy';
import {verifyChangedOrderInputs} from '@/lib/orders/quote-check';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {cleanOrderDocument,type OrderLine,type RegionalOrder} from '@/lib/orders/store';
import {digitalQuotes,orderView,type Campaign} from './data';

const quoteIds=z.array(z.string().startsWith('verified-digital:').max(80)).min(1).max(200);
type DigitalQuote=Awaited<ReturnType<typeof digitalQuotes>>[number];

export function amendDigitalOrder(order:RegionalOrder,quotes:DigitalQuote[],budget:number|null) {
 const targets=new Map(order.document.lines.map(line=>[line.id,line]));
 const replacements=new Map<string,OrderLine>();
 for(const {line:quote,firm,replacesLineId} of quotes){
  const original=targets.get(replacesLineId??'');
  check(original?.media==='Digital'&&original.marketId===quote.marketId&&!replacements.has(original.id)&&
    original.start===quote.start&&original.end===quote.end&&original.format===quote.format,
  'A verified amendment does not match this order and flight. Reload and review the placement.');
  const prior=orderLineCharges(original).due;
  const revised=orderLineCharges(quote).due;
  check(prior!==null&&revised!==null&&revised<=prior,'The verified terms exceed this placement’s budget.');
  const next:OrderLine={...original,station:firm,program:quote.program,amount:quote.amount,rate:null,quantity:null,
   feeBasisPoints:quote.feeBasisPoints,inclusiveCapCents:undefined,impressions:quote.impressions,noCharge:false,source:quote.source,
   reportedCpm:null,calculatedCpm:calculatedOrderCpm(quote),
   workbook:{vendor:firm,weekly:original.workbook?.weekly??'',fixedCPM:null,
    internalNotes:original.workbook?.internalNotes??'',terms:quote.source?.label??''}};
  replacements.set(original.id,next);
 }
 const lines=order.document.lines.map(line=>replacements.get(line.id)??line);
 const totals=orderMediaTotals(lines);
 check(totals.digital<=orderMediaTotals(order.document.lines).digital,'The digital budget would be exceeded.');
 check(budget!==null&&lines.every(line=>orderLineCharges(line).due!==null)&&totals.broadcast+totals.digital<=budget,
  'The market order must fit its budget before applying verified terms.');
 return {...order.document,lines};
}

export async function applyDigitalTerms(ctx:OrderRuntime,c:Campaign,order:RegionalOrder,input:unknown){
 const parsed=quoteIds.safeParse(input);
 check(parsed.success,'Choose the published terms to apply.');
 const requested=parsed.data;
 const ids=new Set(requested);
 check(ids.size===requested.length,'Choose distinct verified terms.');
 const scope={clientId:order.clientId,year:order.year,marketId:order.marketIds[0]};
 const market=c.markets.find(m=>m.id===scope.marketId);
 const quotes=(await digitalQuotes(ctx,scope)).filter(q=>q.replacesLineId&&ids.has(q.line.id));
 check(market&&quotes.length===ids.size,'Review the latest published terms for this market.');
 const document=cleanOrderDocument(amendDigitalOrder(order,quotes,market.available),order);
 await verifyChangedOrderInputs(ctx.admin,ctx.supabase,(await ctx.share.directory()).data,scope,document,
  order.document,market=>loadBuyingPolicy(ctx.admin,market).then(r=>r.effective));
 return orderView(await ctx.orders.saveRegionalOrder(ctx.user.id,{operationId:crypto.randomUUID(),
  id:order.id,expectedRevision:order.revision,document}));
}

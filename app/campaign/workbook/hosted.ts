import type {OrderDetail} from '@/lib/orders/store';
import {isMarketOrder,marketOrderKey} from '@/lib/orders/market-order';
import {MARKETS} from '@/lib/domain/catalogs';
import type {Market} from './model';
import {toLine} from './order';

export const pilotCampaign='d4d1cf68-9534-4573-aa04-038badd64625';
export const pilotMarket='epic3-austin';
export const pilotKey=marketOrderKey('epic3',2027,pilotMarket);
type Plan={id:string;clientId:string;year:number;workflow:string;name:string;markets:{marketId:string;region:string;override:number;channels?:{r3?:number}}[]};
export function hostedMarket(plan:Plan,o:OrderDetail):Market{
 const row=plan.markets.find(r=>r.marketId===pilotMarket);
 if(!row||plan.id!==pilotCampaign||plan.clientId!=='epic3'||plan.year!==2027||plan.workflow!=='broadcast'||
  o.originKey!==pilotKey||!isMarketOrder(o)||o.clientId!==plan.clientId||o.year!==plan.year||o.workflow!=='broadcast'||
  o.marketIds[0]!==pilotMarket||o.document.lines.some(l=>l.marketId!==pilotMarket))
  throw Error('Order does not belong to this campaign.');
 const budget=row.override,reserve=row.channels?.r3;
 if(!Number.isSafeInteger(budget)||reserve===undefined||!Number.isSafeInteger(reserve)||reserve<0||reserve>budget)
  throw Error('Check the Austin budget and weather reserve.');
 const m:Market={id:pilotMarket,title:MARKETS[pilotMarket].name,order:o.id,region:row.region,revision:o.revision,
  unified:true,edits:{},lines:[],budget,reserve,available:budget-reserve,totals:{},summary:undefined,
  flight:[o.document.start,o.document.end].filter(Boolean).join(' through ')};
 const initial=o.history.filter(h=>h.type==='saved').sort((a,b)=>a.revision-b.revision)
  .map(h=>h.detail?.after as OrderDetail['document']|undefined).find(doc=>doc?.lines.some(l=>l.workbook?.referenceCPM));
 m.lines=(initial?.lines??[]).map(l=>{
  const base=toLine(l,m);
  return {...base,vs:l.workbook?.comparison??'',target:l.workbook?.target??'',link:l.workbook?.sourceLink,
    cpm:l.workbook?.referenceCPM||base.cpm};
 });
 return {...m,lines:o.document.lines.map(l=>toLine(l,m))};
}
export function campaignTabs(plan:Plan){
 return plan.markets.map(r=>({id:r.marketId,region:r.region,title:String(MARKETS[r.marketId]?.name||r.marketId)}))
  .sort((a,b)=>a.title.localeCompare(b.title));
}

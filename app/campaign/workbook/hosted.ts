import type {OrderDetail} from '@/lib/orders/store';
import {isMarketOrder,marketOrderKey} from '@/lib/orders/market-order';
import {MARKETS} from '@/lib/domain/catalogs';
import type {Market} from './model';
import {toLine} from './order';

export const pilotCampaign='d4d1cf68-9534-4573-aa04-038badd64625';
export const pilotMarket='epic3-austin';
export const pilotKey=marketOrderKey('epic3',2027,pilotMarket);
type Plan={id:string;clientId:string;year:number;workflow:string;name:string;markets:{marketId:string;region:string;override:number|null;sharedBudgetMarketId?:string;channels?:{r3?:number}}[]};
type Draft=Pick<OrderDetail,'marketIds'|'year'|'clientId'|'workflow'|'originKey'|'id'|'revision'|'document'> & {history?:Pick<OrderDetail['history'][number],'type'|'detail'|'revision'>[]};
export function hostedMarket(plan:Plan,o:Draft):Market{
 const market=o.marketIds[0];
 const row=plan.markets.find(r=>r.marketId===market);
 if(!row||plan.id!==pilotCampaign||plan.clientId!=='epic3'||plan.year!==2027||plan.workflow!=='broadcast'||
  !isMarketOrder(o)||o.clientId!==plan.clientId||o.year!==plan.year||o.workflow!=='broadcast'||
  o.document.lines.some(l=>l.marketId!==market))
  throw Error('Order does not belong to this campaign.');
 const budget=row.sharedBudgetMarketId?0:row.override,reserve=row.sharedBudgetMarketId?0:row.channels?.r3;
 if(budget===null||!Number.isSafeInteger(budget)||reserve===undefined||!Number.isSafeInteger(reserve)||reserve<0||reserve>budget)
  throw Error('Check the market budget and weather reserve.');
 const m:Market={id:market,sharedWith:row.sharedBudgetMarketId,title:marketTitle(market),order:o.id,region:row.region,revision:o.revision,
  unified:true,edits:{},lines:[],budget,reserve,available:budget-reserve,totals:{},summary:undefined,
  flight:[o.document.start,o.document.end].filter(Boolean).join(' through ')};
 const initial=o.document.lines.some(l=>l.workbook?.approved)?undefined:o.history?.filter(h=>h.type==='saved').sort((a,b)=>a.revision-b.revision)
  .map(h=>h.detail?.after as OrderDetail['document']|undefined).find(doc=>doc?.lines.some(l=>l.workbook?.referenceCPM));
 m.lines=(initial?.lines??[]).map(l=>{
  const base=toLine(l,m);
  return {...base,vs:l.workbook?.comparison??'',target:l.workbook?.target??'',link:l.workbook?.sourceLink,
    cpm:l.workbook?.referenceCPM||base.cpm};
 });
 // Compare edits against the imported row, even when no order history was fetched.
 for(const line of o.document.lines){
  const w=line.workbook,a=w?.approved;
  if(!w||!a||a.placement!==toLine(line,m).placement)continue;
  m.lines.push({...toLine(line,m),amount:a.amount,spots:a.spots,imps:a.impressions??undefined,
   weeks:a.weekly,schedule:a.schedule,vs:w.comparison??'',target:w.target??'',link:w.sourceLink,cpm:w.referenceCPM??''});
 }
 return {...m,lines:o.document.lines.map(l=>toLine(l,m))};
}
export function marketTitle(id:string){
 if(id==='epic3-hill-houston')return 'Houston North';
 if(id==='epic3-hill-tampa')return 'Tampa East';
 return String(MARKETS[id]?.name||id);
}
export function campaignTabs(plan:Plan){
 return plan.markets.map(r=>({id:r.marketId,region:r.region,title:marketTitle(r.marketId)}))
  .sort((a,b)=>a.title.localeCompare(b.title));
}

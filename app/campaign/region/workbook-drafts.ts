import {createHash} from 'node:crypto';
import {check} from '@/lib/domain/types';
import {orderMediaTotals,splitInclusiveBudget} from '@/lib/orders/metrics';
import {loadBuyingPolicy} from '@/lib/orders/order-policy';
import {checkBuyingPolicy} from '@/lib/orders/quote-check';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {projectBroadcastSchedule} from '@/lib/orders/spot-assignments';
import {cleanOrderDocument,orderTotal,type OrderLine,type RegionalOrder} from '@/lib/orders/store';
import {pilotCampaign} from '../workbook/hosted';
import type {Campaign} from './data';

// Pin reviewed worksheet rows, deletions, order IDs and revisions. Commercial data
// stays in the buyer's import file, never in the browser bundle or repository.
const reviewed:Record<string,string>={
  "epic3-austin": "04264e5c3ed2e454178554d53bd1d455082b3f998496e6650716e4c8b10a3867",
  "epic3-oklahoma-city": "c91721d4e3dae0232d102402b67fd43b1edf25c9d2570c9bf588621ff39d2bbc",
  "epic3-hill-cincinnati": "02c2c87eff005498ddf1ab680fa2c83e43c332b928ed9351ee1fc55329bd7571",
  "epic3-cleveland": "269c300ee423533d6ad1264d4302dce8720172422823696662959238e0409272",
  "epic3-colorado-springs": "484af987337a611fc9e32417d926968ee4d1f383584289e185a80b9dbcf158a5",
  "epic3-des-moines": "dd028263f43cdeb44950d3e82d65d732e0d314aae2c5c1edb7c8d66409774dcf",
  "epic3-fort-wayne": "14dcbdbf81b0a4455e8b3773d2f452f867c49cba59a375fc2977277756d5d40f",
  "epic3-kansas-city": "1ebd1f5a4e48eda656bcbc2722c4a913169c3c405f183f190b5e982b5772751d",
  "epic3-hill-knoxville": "1586ce190176c687f32b191ec1d55410e0ecdf2f1687d6bce7d15282b55cbf33",
  "epic3-hill-memphis": "03bb22fcd7882aa820b701b7f282bae498b309f2c3b743913fd4f950c0a96e8d",
  "epic3-hill-nashville": "1342e39883ff12a48ac17407d3982a0c26f32ce911d93fbfb6c93c889e91c9fe",
  "epic3-omaha": "4b9f77f9fe6edfa569e451ed5f27a78916b91f02bd3d12cc8e1539267d7adf74"
};
const workbook='https://docs.google.com/spreadsheets/d/11LP9gLEhMNgz02JWC9PXfzOvJp7ec-szy4DThE8jsM4/edit';
type Row={row:number;station:string;program:string;start:string;end:string;days:string;
 terms:string;total:number;impressions:number|null};
type Plan={market:string;orderId:string;revision:number;cap:number;digitalTotal:number;
 tab:string;gid:number;remove:string[];
 broadcast:(Row & {media:'TV'|'Radio';vendor:string;qty:number;rate:number;weekly:number[];impressions:number;note:string})[];
 digital:(Row & {format:string;fee:number;cpm:number|null})[]};
const cents=(n:number)=>Math.round(n*100);

export function reviewedPlan(raw:unknown,market:string){
 check(raw&&Object.hasOwn(reviewed,market)&&
   createHash('sha256').update(JSON.stringify(raw)).digest('hex')===reviewed[market],
   'Choose the reviewed December 30 workbook rows for this market.');
 return raw as Plan;
}

export function workbookDraft(order:RegionalOrder,p:Plan,available:number|null){
 const {document:doc}=order;
 const south=p.market==='epic3-austin'||p.market==='epic3-oklahoma-city';
 check(order.id===p.orderId&&order.marketIds.length===1&&order.marketIds[0]===p.market&&
   order.clientId==='epic3'&&order.year===2027&&order.workflow==='broadcast'&&!order.currentIssue&&
   order.revision===p.revision&&available===cents(p.cap),'This draft or its budget changed. Review it again.');
 const removed=doc.lines.filter(l=>p.remove.includes(l.id));
 check(removed.length===p.remove.length&&removed.every(l=>l.marketId===p.market&&!l.rateApproval&&!l.source&&
  !/youtube/i.test(l.program)&&(south||l.media==='Digital'))&&(south||!p.broadcast.length),
 'Only the reviewed workbook lines can change.');
 function base(r:Row,media:OrderLine['media'],vendor:string,note:string):OrderLine{
  const ref='B'+r.row+':S'+r.row,url=workbook+'#gid='+p.gid+'&range='+ref;
  const id='workbook-draft:'+p.gid+':'+r.row;
  check(r.start>=doc.start&&r.end<=doc.end,'The worksheet flight falls outside the order.');
  return {id,marketId:p.market,media,station:r.station,program:r.program,days:r.days,format:'',
   start:r.start,end:r.end,amount:null,rate:null,quantity:null,noCharge:false,notes:'',
   impressions:r.impressions,calculatedCpm:null,
   source:{kind:media==='Digital'?'digital':'broadcast',id,label:'Workbook draft · verify before booking',
    locator:p.tab+'!'+ref,url,year:2027,revision:'2026-12-30'},
   workbook:{vendor,sourceLink:url,terms:r.terms,weekly:'',fixedCPM:null,internalNotes:note}};
 }
 const imports:OrderLine[]=[];
 for(const r of p.broadcast){
  const line=base(r,r.media,r.vendor,r.note);
  check(r.weekly.reduce((s,n)=>s+n,0)===r.qty&&cents(r.rate)*r.qty===cents(r.total)&&
    r.impressions%r.qty===0,'Check worksheet spot counts, rates and audience.');
  line.rate=cents(r.rate);line.quantity=r.qty;line.audience=r.impressions/r.qty;
  const weekly=Object.fromEntries(r.weekly.flatMap((n,i)=>n?
   [[new Date(Date.parse(r.start)+i*604800000).toISOString().slice(0,10),n]]:[]));
  const projected=projectBroadcastSchedule(line,doc,{weekly,dated:{}});
  check(projected.line&&projected.line.workbook?.weekly===r.weekly.join(' '),'Check the workbook flight and run days.');
  if(r.media==='Radio')projected.line.spotsPerDay=2;
  imports.push(projected.line);
 }
 for(const r of p.digital){
  const line=base(r,'Digital',r.station,r.cpm===null?'Confirm format, CPM and delivery.':'');
  line.format=r.format;line.workbook!.fixedCPM=r.cpm;
  const cap=cents(r.total),split=splitInclusiveBudget(cap,r.fee?1500:0);
  check(split.fee===cents(r.fee)&&r.impressions===(r.cpm===null?null:Math.round(split.base*1000/cents(r.cpm))),
   'The worksheet fee or delivery does not reconcile.');
  line.amount=split.base;
  if(r.fee){line.feeBasisPoints=1500;line.inclusiveCapCents=cap}
  imports.push(line);
 }
 const kept=doc.lines.filter(l=>!p.remove.includes(l.id));
 const lines=[...imports.filter(l=>l.media!=='Digital'),...kept,...imports.filter(l=>l.media==='Digital')];
 const clean=cleanOrderDocument({...doc,lines},order);
 const total=orderTotal(clean);
 check(orderMediaTotals(clean.lines).digital===cents(p.digitalTotal)&&total<=available&&(!south||total===available),
  'The workbook draft does not reconcile with the market budget.');
 // Keep untouched lines byte-for-byte, including any optional source metadata.
 const original=new Map(kept.map(l=>[l.id,l]));
 return {...doc,lines:clean.lines.map(l=>original.get(l.id)??l)};
}

export async function importWorkbookDraft(ctx:OrderRuntime,c:Campaign,o:RegionalOrder,raw:unknown,save:boolean){
 check(c.id===pilotCampaign,'Choose Weed Man 2027.');
 const marketId=o.marketIds[0],p=reviewedPlan(raw,marketId);
 const market=c.markets.find(m=>m.id===marketId);
 check(market?.orderId===o.id,'Review this order in its original market.');
 const document=workbookDraft(o,p,market.available);
 const policy=await loadBuyingPolicy(ctx.admin,{marketId,clientId:o.clientId,year:o.year});
 for(const l of document.lines)if(l.source?.id.startsWith('workbook-draft:')){
  checkBuyingPolicy(policy.effective,l,l.workbook?.weekly.split(' ').map(Number).filter(Boolean));
 }
 const summary={title:market.title,total:orderTotal(document),digital:orderMediaTotals(document.lines).digital,
  spots:document.lines.reduce((n,l)=>n+(l.media==='Digital'?0:l.quantity??0),0)};
 if(save)await ctx.orders.saveRegionalOrder(ctx.user.id,{operationId:crypto.randomUUID(),id:o.id,expectedRevision:o.revision,document});
 return summary;
}

import {deliveryBasis,recount} from '@/lib/orders/broadcast-delivery';
import {cleanOrderDocument,orderLineAmount,type OrderDetail,type OrderLine} from '@/lib/orders/store';
import {calculatedOrderCpm,orderLineCharges} from '@/lib/orders/metrics';
import {model,linesFor,money,validate,type Edits,type Sheet,type Market,type Line} from './model';

export const pilot=(s:Sheet)=>s.campaign_id==='d4d1cf68-9534-4573-aa04-038badd64625'&&s.market_id==='epic3-austin';
export function verify(s:Sheet,o:OrderDetail){
 if(!pilot(s)||o.id!==s.order_id||o.clientId!=='epic3'||o.year!==2027||o.workflow!=='broadcast'||
    o.marketIds.length!==1||o.marketIds[0]!==s.market_id||o.document.lines.some(l=>l.marketId!==s.market_id))
   throw Error('Austin order identity mismatch.');
}
function iso(date:string){
 if(!date)return date;
 if(/^\d{4}-\d\d-\d\d$/.test(date))return date;
 return new Date(date+' UTC').toISOString().slice(0,10);
}
function fromLine(l:Line,marketId:string):OrderLine{
 const digital=l.group==='Digital',net=digital&&!l.gross;
 const [station,...program]=l.placement.split(' · ');
 const counts=l.weeks?l.weeks.split(' ').map(Number):[];
 const line:OrderLine={id:l.id,marketId,media:l.group as OrderLine['media'],station:digital?l.vendor:station,
  program:digital?l.placement:program.join(' · '),days:l.days,start:iso(l.start),end:iso(l.end),format:digital?l.schedule:'',
  rate:digital?null:l.rate,quantity:digital?null:l.spots,amount:digital?(net?l.net:l.amount):null,
  ...(net?{inclusiveCapCents:l.amount,feeBasisPoints:1500,feeBasis:l.feeBasis}:{}),
  impressions:l.imps??null,noCharge:false,notes:'',
  ...(counts.length?{weeks:counts.length,spotsPerWeek:counts.every(n=>n===counts[0])?counts[0]:null}:{}),
  ...(l.spots&&l.imps&&l.imps%l.spots===0?{audience:l.imps/l.spots}:{}),
  workbook:{vendor:l.vendor,weekly:l.weeks,terms:l.terms,fixedCPM:l.fixedCPM??null,internalNotes:l.notes}};
 if(orderLineAmount(line)!==l.amount||orderLineCharges(line).fee!==l.fee)throw Error('Check charges for row '+l.id);
 return {...line,calculatedCpm:calculatedOrderCpm(line)};
}
export function initialDocument(s:Sheet,o:OrderDetail){
 verify(s,o);
 const m=model(s);
 if(o.currentIssue||!validate(m,s.edits))throw Error('Cannot import this revision.');
 return cleanOrderDocument({...o.document,lines:linesFor(m,m.edits).map(l=>fromLine(l,m.id))},o);
}
export function toLine(l:OrderLine,m:Market):Line{
 const old=m.lines.find(x=>x.id===l.id);
 const digital=l.media==='Digital',w=l.workbook;
 const {due,media,fee}=orderLineCharges(l);
 const net=l.feeBasisPoints!=null,spots=l.quantity??0,rate=l.rate??0;
 const weekly=w?.weekly||((l.weeks&&Number.isInteger(l.weeks)&&l.weeks<=52&&l.spotsPerWeek&&l.weeks*l.spotsPerWeek===spots)?Array(l.weeks).fill(l.spotsPerWeek).join(' '):'');
 const placement=digital?l.program:[l.station,l.program].filter(Boolean).join(' · ');
 const match=old&&old.placement===placement&&old.group===l.media;
 const unchanged=match&&old.amount===due&&old.imps===(l.impressions??undefined)&&old.spots===spots;
 const cpm=calculatedOrderCpm(l);
 const prior=match&&old.vs.match(/^(Higher|Lower|Same) · \$([\d.]+)(?:\s|$)/);
 const priorCents=prior?Math.round(+prior[2]*100):null;
 return {id:l.id,group:l.media,vendor:digital?l.station:w?.vendor||l.station,placement,
  amount:due??0,gross:net?0:due??0,net:net?media??0:Math.round((due??0)*85/100),fee:fee??0,feeBasis:l.feeBasis,
  spots,rate,weeks:weekly,schedule:digital?l.format:match&&weekly===old.weeks&&old.spots===spots?old.schedule:weekly?weekly.split(' ').join(' + ')+' = '+spots:'Schedule pending',
  simple:!digital&&!l.noCharge&&l.amount===null&&spots>0&&rate>0,
  price:digital&&!l.noCharge&&l.quantity===null&&l.rate===null&&(!net||l.feeBasisPoints===1500&&l.inclusiveCapCents!=null),
  days:l.days,start:match&&iso(old.start)===l.start?old.start:l.start,end:match&&iso(old.end)===l.end?old.end:l.end,
  impressionBasis:deliveryBasis(l),imps:l.impressions??undefined,impsLabel:unchanged?w?.approved?.impsLabel||'Pending':'Pending',fixedCPM:w?.fixedCPM??undefined,
  terms:w?.terms??l.source?.label??'',link:match?old.link:undefined,
  cpm:unchanged?old.cpm:cpm===null?'Pending':money(cpm),
  vs:unchanged?old.vs:prior&&priorCents!==null&&cpm!==null?(cpm===priorCents?'Same':cpm>priorCents?'Higher':'Lower')+' · $'+prior[2]:'',
  target:match&&old.imps===l.impressions&&old.spots===spots?old.target:'',notes:w?.internalNotes??l.notes};
}
export function orderMarket(s:Sheet,o:OrderDetail):Market{
 verify(s,o);
 const m=model(s);
 return {...m,unified:true,revision:o.revision,lines:o.document.lines.map(l=>toLine(l,m)),edits:{}};
}
export function editedDocument(s:Sheet,o:OrderDetail,revision:number,edits:Edits){
 return changeMarket(orderMarket(s,o),o,revision,edits);
}
export function changeMarket(m:Market,o:OrderDetail,revision:number,edits:Edits){
 if(m.order!==o.id||m.id!==o.marketIds[0]||o.marketIds.length!==1)throw Error('Wrong order.');
 if(o.currentIssue||revision!==o.revision||!validate(m,edits))throw Error('Check the order revision and edits.');
 const lines=linesFor(m,edits).map(l=>{
  const e=edits[l.id];
  if((e?.added||e?.copy)&&o.document.lines.some(x=>x.id===l.id))throw Error('Duplicate placement.');
  if(e?.added){
   return fromLine(l,m.id);
  }
  const prev=o.document.lines.find(x=>x.id===(e?.copy??l.id))!;
  if(!e)return prev;
  const next={...prev,id:l.id};
  if(e.rate!==undefined&&next.rate!==l.rate){next.rate=l.rate;delete next.rateApproval;}
  if(e.weeks!==undefined){
   delete next.spotAssignments;
   next.quantity=l.spots;next.weeks=e.weeks.split(' ').length;next.spotsPerWeek=null;
   Object.assign(next,recount(prev,l.spots));
  }
  if(e.amount!==undefined){
   next.amount=l.gross||l.net;next.impressions=l.imps??null;
   if(!l.gross)next.inclusiveCapCents=l.amount;
  }
  if(prev.workbook)next.workbook={...prev.workbook,weekly:e.weeks??prev.workbook.weekly,internalNotes:l.notes};
  else if(e.notes!==undefined)next.notes=e.notes;
  if(e.weeks!==undefined&&!next.workbook)next.workbook={weekly:e.weeks,internalNotes:l.notes,terms:l.terms,vendor:l.vendor,fixedCPM:null};
  if(l.changed)next.calculatedCpm=calculatedOrderCpm(next);
  return next;
 });
 return cleanOrderDocument({...o.document,lines},o);
}

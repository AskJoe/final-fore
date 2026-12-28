import {regionalSheet,regionalSheetAccess} from '@/lib/order-assistant/regional-sheets';
import type {RankedSlot} from '../workbook/regions-data';
import type {Campaign} from './data';

type Row = (string|number|boolean|null)[];
type SheetField = {id:string;market:string;medium:string;status:string;renewal:boolean;station:string;hours:string;dates:string;price:number|null;audience:number|null};
type Fields = Map<string,SheetField|null>;
const clean=(v:unknown)=>typeof v==='string'?v.trim():'';
const station=(v:string)=>v.trim().toUpperCase().split(/\s+/)[0];
const hours=(v:string)=>v.toLowerCase().replace(/\s+/g,'').replace(/[–—]/g,'-');

// Only import display metadata. Never use a sheet key for saving offers or orders.
export function sheetFields(rows:Row[],markets:Set<string>):Fields{
 const fields:Fields=new Map();
 const headers=rows[0]??[];
 const column=(name:string)=>headers.indexOf(name);
 const key=column('Final Fore placement ID'),status=column('Radio quote status');
 if(key<0||status<0)return fields;
 const price=headers.findIndex(h=>/^\d{4} price$/.test(clean(h)));
 const audience=headers.findIndex(h=>/^\d{4} submitted imps \/ spot$/.test(clean(h)));
 for(const row of rows.slice(1)){
  const raw=clean(row[key]);
  if(!raw)continue;
  let parts:unknown;
  try{parts=JSON.parse(raw)}catch{continue}
  if(!Array.isArray(parts)||!markets.has(parts[0])||!parts.every(p=>typeof p==='string'&&p.length>0&&p.length<256)||
    !(parts.length===2||parts.length===3&&parts[1]==='radio-quote'))continue;
  const id=JSON.stringify(parts),medium=clean(row[column('Media')]);
  const amount=row[price],imps=row[audience];
  fields.set(id,fields.has(id)?null:{
   id,market:parts[0],medium,status:clean(row[status]).slice(0,600),renewal:row[column('Rank')]==='Renewal'&&medium==='Radio',
   station:station(clean(row[column('Station')])),hours:hours(clean(row[column('Quoted hours')])),
   dates:clean(row[column('Radio quote dates')]),price:typeof amount==='number'?Math.round(amount*100):null,
   audience:typeof imps==='number'&&imps>0?imps:null,
  });
 }
 return fields;
}

// One optional, bounded read for the authenticated market batch. No shared client cache.
export async function publishedFields(c:Campaign,markets:Campaign['markets']):Promise<Fields>{
 const mid=new Set(markets.filter(m=>m.region==='Mid').map(m=>m.id));
 const id=mid.size?regionalSheet(c.id,'Mid'):undefined;
 if(!id)return new Map();
 let timeout:ReturnType<typeof setTimeout>|undefined;
 try{
  const read=regionalSheetAccess(id).then(reader=>reader.readValues([
   "'Negotiations'!B2:F","'Negotiations'!K2:L","'Negotiations'!U2:W"
  ]));
  const [programs,prices,metadata]=await Promise.race([read,new Promise<never>((_,reject)=>{
   timeout=setTimeout(()=>reject(new Error('Sheet lookup timed out')),2800);
  })]);
  return sheetFields(programs.map((row,i)=>[row[0],row[1],row[2],row[3],row[4],prices[i]?.[0]??null,prices[i]?.[1]??null,...(metadata[i]??[])]),mid);
 }catch{
  // Quotes must stay available even if the configured spreadsheet is offline.
  return new Map();
 }finally{clearTimeout(timeout)}
}

// Only identify a previously published TV quote. Prices and approval keys
// still come from the station and the team's saved negotiation records.
export function tvSheetAudience(field:SheetField|null|undefined,market:string,slot:RankedSlot,price:number|null){
 if(!field||field.market!==market||field.medium!=='TV'||slot.medium!=='TV'||!field.hours||
    field.hours!==hours(slot.slot)||field.price!==price||!field.audience||
    field.station.split('-')[0]!==station(slot.station).split('-')[0])return;
 return field.audience;
}

export function placementFields(market:string,slots:RankedSlot[],fields:Fields){
 const result=new Map<string,{placementId:string;radioQuoteStatus?:string}>();
 const renewals=[...fields.values()].filter((f):f is SheetField=>!!f?.renewal&&f.market===market);
 const matches=(s:RankedSlot,f:SheetField)=>s.medium==='Radio'&&!s.slotId&&s.rate!=null&&s.rate===f.price&&
  !!f.hours&&hours(s.slot)===f.hours&&station(s.station)===f.station&&!!s.quoteStart&&!!s.quoteEnd&&
  f.dates===s.quoteStart+' – '+s.quoteEnd;
 for(const slot of slots){
  const standard=JSON.stringify([market,slot.slotId??slot.id]);
  const direct=JSON.stringify([market,slot.id]);
  const review=JSON.stringify([market,'radio-quote',slot.id]);
  const radio=slot.medium==='Radio';
  let linked=[...(radio?[review]:[]),direct,standard].map(id=>fields.get(id)).find(f=>f?.medium===slot.medium);
  // A few imported renewals use a prior order ID. Require a unique quoted
  // station, time, price and period in both directions, never a station alone.
  if(!linked&&radio&&!slot.slotId){
   const possible=renewals.filter(f=>matches(slot,f));
   if(possible.length===1&&slots.filter(s=>matches(s,possible[0])).length===1)linked=possible[0];
  }
  result.set(slot.id,{placementId:linked?.id??(slot.reviewOnly?review:standard),
   radioQuoteStatus:radio?linked?.status||slot.radioQuoteStatus||undefined:undefined});
 }
 return result;
}

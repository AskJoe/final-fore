import {orderTime} from '@/lib/orders/order-time';
import type {RankedSlot,RegionsLine,RegionsOffers} from './regions-data';

export type RegionsMode='current'|'proposed';
export const orderColumns=['Market','Station','Program / daypart','Original','Negotiated','Order','Spots','Order total',
  'Quoted hours','Agreed / used hours','Rate source','File ID / row','Prior year paid','Negotiate to'];
export const rankedColumns=['Rank','Station','Program / daypart','Imps / spot','Prior year paid','This year’s price',
  'Negotiate to','Original quote','Quoted hours','Source / row'];
export const columns=[...orderColumns,...rankedColumns,'Frankie’s rationale'];
const orderWidths=[145,111,208,94,106,98,65,108,163,167,180,119,112,112];
export const widths=[...orderWidths,74,111,208,85,112,112,112,112,163,200,600];
export const modeLabel={current:'Current order',proposed:'Frankie’s Proposed Order'};
const time=(minute:number)=> {
  const hour=Math.floor(minute/60)%24;
  return (hour%12||12)+':'+String(minute%60).padStart(2,'0')+(hour<12?'a':'p');
};

function sourceQuote(line:RegionsLine,options:RegionsOffers|undefined,slotId?:string) {
  if(!line.start||!line.end) return undefined;
  const hits=options?.quoted.filter(slot=>slot.medium===line.media&&slot.quoteStart&&slot.quoteEnd&&
    slot.quoteStart<=line.start&&slot.quoteEnd>=line.end&&(options.slotCatalogRevision?!!slotId&&slot.slotId===slotId:
    !!line.researchRowId&&slot.researchRowId===line.researchRowId&&slot.station===line.station));
  return hits?.length===1?hits[0]:undefined;
}

function fileRow(file?:string,locator?:string) {
  const row=locator?.match(/\brow\s+(\d+)\b/i)?.[1];
  return [file,row??locator].filter(Boolean).join(' / ');
}

export function placementPricing(line:RegionsLine,options:RegionsOffers|undefined,saved:RegionsLine|undefined,mode:RegionsMode) {
  const sameSchedule=saved&&saved.station===line.station&&saved.program===line.program&&
    saved.format===line.format&&saved.days===line.days;
  const historical=options?.slotCatalogRevision
    ? (mode==='current'?options.orderPricing:options.proposalPricing)?.[line.id]
    : sameSchedule?options?.orderPricing[line.id]:undefined;
  const quote=sourceQuote(line,options,historical?.slotId);
  const prior=historical?.priorRate;
  const ask=quote?.rate??line.rate;
  const target=!line.rateApproval&&prior!=null&&ask!=null&&ask>prior?prior:null;
  const negotiated=line.rateApproval?.rate??quote?.negotiated;
  const schedule=orderTime(line.days,line.program,line.days);
  const agreedHours=schedule.start===null?'':time(schedule.start)+(schedule.end===null?'':'-'+time(schedule.end));
  const source=quote?.sourceName??line.source;
  const locator=quote?.locator??line.locator;
  return {original:line.rateApproval?.originalRate??quote?.quote,negotiated,prior,target,
    quotedHours:quote?.slot||line.quotedHours,agreedHours:[line.days,agreedHours].filter(Boolean).join(' '),
    source,sourceLabel:!quote&&line.sourceYear?line.sourceYear+' '+(locator?.split(' · ')[0]||'order source'):source,
    locator,file:fileRow(quote?.source??line.sourceId,locator),
    priorLabel:!historical?.slotId&&options?.slotCatalogRevision?'Review slot link':'',
    priorSource:historical?.priorRateSource,targetLabel:line.rateApproval?'Approved':prior!=null&&ask!=null?'No increase':'',
  };
}

export function rankedSource(slot:RankedSlot) {
  return [slot.sourceName,fileRow(slot.source,slot.locator)].filter(Boolean).join(' · ');
}

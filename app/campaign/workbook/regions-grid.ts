import {orderTime} from '@/lib/orders/order-time';
import {broadcastCallsign} from '@/lib/orders/broadcast-radio-evidence';
import {radioProgramLabel} from '@/lib/orders/radio-display';
import type {RankedSlot,RegionsLine,RegionsOffers} from './regions-data';

export type RegionsMode='current'|'proposed';
export type RegionsTab=RegionsMode|'negotiations'|'radio-submissions';
export const negotiationImpressionColumns=[10,12] as const;
export const negotiationRadioHeadings=['Radio quote dates','Radio quote status'] as const;
export const negotiationColumns=(year:number,showCpms:boolean)=>['Market','Media','Rank','Station','Program / daypart',
  'Quoted hours',showCpms?'Ranking imps / spot':'Imps / spot',(year-1)+' paid',year+' price','Increase / spot',
  ...(showCpms?[year+' submitted imps / spot',year+' submitted CPM',(year-1)+' paid imps / spot',(year-1)+' paid CPM','CPM increase']:[]),
  'Rep firm','Rep name','Rep email',...(showCpms?negotiationRadioHeadings:[])];
export const negotiationWidths=(showCpms:boolean)=>[
  138,63,50,84,180,116,90,84,84,92,...(showCpms?[130,112,112,105,99]:[]),154,154,244,...(showCpms?[155,230]:[]),
];
export const newsSportsNegotiationReason='Shortlisted news or sports is flagged even when the prior-year paid rate is blank.';
export const orderColumns=['Market','Station','Program / daypart','Original','Negotiated','Order','Spots','Order total',
  'Quoted hours','Agreed / used hours','Rate source','File ID / row','Prior year paid','Negotiate to'];
export const rankedColumns=['Rank','Station','Program / daypart','Imps / spot','Prior year paid','This year’s price',
  'Negotiate to','Original quote','Quoted hours'];
export const rankedHeadings=(medium:'TV'|'Radio')=>[medium+' rank',...rankedColumns.slice(1)];
export const columns=[...orderColumns,...rankedHeadings('TV'),...rankedHeadings('Radio'),'Frankie’s rationale'];
const orderWidths=[145,111,208,94,106,98,65,108,163,167,180,119,112,112];
const rankedWidths=[64,88,177,77,86,86,84,83,115];
export const widths=[...orderWidths,...rankedWidths,...rankedWidths,600];
export const midOrderPriceNote=(year:number)=>
  'Rates are per spot. Radio submitted CPM uses the rep’s audience estimate. Radio rankings may use an indexed ratings book. The '+year+' negotiated rate is blank until there’s a documented agreement. Planned totals and rationale use the rates in each plan.';
export const midPriceHeadings=(year:number)=>[year+' rep quote',(year-1)+' paid',year+' negotiated rate'];
export const midOrderHeadings=(year:number)=>[
  ...orderColumns.slice(0,3),...midPriceHeadings(year),'Spots','Planned total','Quoted hours / dates','Agreed / used hours / flight',
  ...orderColumns.slice(10,12),
];
export const midRankedHeadings=(year:number,medium:'TV'|'Radio')=>{
  const [quote,prior,negotiated]=midPriceHeadings(year);
  const pricing=[quote,year+' submitted CPM',prior,(year-1)+' paid CPM',negotiated];
  return [medium+' rank',...rankedColumns.slice(1,3),medium==='Radio'?'Ranking imps / spot':rankedColumns[3],
    ...pricing,medium==='Radio'?'Quoted hours / dates':'Quoted hours'];
};
export const midOrderWidths=[145,111,208,94,106,125,65,108,163,167,210,250];
export const midRankedWidths=[
  [64,88,177,77,86,110,86,104,125,115],
  [64,88,205,77,86,110,86,104,125,188],
];
export const missingPaidRate='The prior-year paid rate is blank because this placement has no verified paid-rate link.';
export const paidRateNote=(value:number|null|undefined,source:string|undefined,unlinked:boolean)=>
  value!=null?source:unlinked?missingPaidRate:undefined;
export const modeLabel={current:'Current order',proposed:'Frankie’s Proposed Order'};
export const rankDescription='Up to 15 TV and 10 radio spots per market. Orange marks news and sports to negotiate, even when the prior-year paid rate is blank. Each list starts with those picks, then fills the remaining spots by impressions per spot.';
export const negotiationOrange='#ffd8aa';
export const rankLabel=(slot:RankedSlot)=>slot.medium+' '+slot.rank;
export const rankedPanels=(options?:RegionsOffers)=>({
  tv:options?.ranked.filter(slot=>slot.medium==='TV')??[],
  radio:options?.ranked.filter(slot=>slot.medium==='Radio')??[],
});
const time=(minute:number)=> {
  const hour=Math.floor(minute/60)%24;
  return (hour%12||12)+':'+String(minute%60).padStart(2,'0')+(hour<12?'a':'p');
};

function hoursAndFlight(hours:string,start?:string,end?:string) {
  return [hours,start&&end?start+' – '+end:''].filter(Boolean).join(' · ');
}

export function rankedProgram(slot:RankedSlot) {
  return slot.medium==='Radio'
    ? radioProgramLabel(slot.slot||slot.program,slot.slot,slot.radioGenre,slot.program)
    : slot.program||slot.slot;
}

export function rankedHours(slot:RankedSlot) {
  return (slot.medium==='Radio'?hoursAndFlight(slot.slot,slot.quoteStart,slot.quoteEnd):slot.slot)||'—';
}

export function rankedQuote(slot:RankedSlot) {
  const note=slot.quoteStart&&slot.quoteEnd&&slot.rate!==slot.quote
    ?'Rep quote for '+slot.quoteStart+' through '+slot.quoteEnd+(slot.locator?' · '+slot.locator:''):undefined;
  return {rate:slot.rate??slot.quote,note};
}

const impressionsFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const impressionsPerSpot=(value:number|null|undefined)=>value!=null&&value>0?value:null;
export const formatImpressionsPerSpot=(value:number|null)=>value===null?'':impressionsFormat.format(value);
const spotCpm=(rate:number|null|undefined,impressions:number|null|undefined)=>
  rate!=null&&impressions!=null&&impressions>0?Math.round(rate*1000/impressions):null;
export function rankedCpms(slot:RankedSlot) {
  const quote=rankedQuote(slot);
  const submittedImpressions=impressionsPerSpot(slot.medium==='Radio'?slot.radioSubmittedAudience:slot.audience);
  const priorImpressions=slot.priorRateId?impressionsPerSpot(slot.priorImpressionsPerSpot):null;
  const submitted=spotCpm(quote.rate,submittedImpressions);
  const prior=spotCpm(slot.priorRate,priorImpressions);
  return {
    submitted,prior,submittedImpressions,priorImpressions,
    increase:submitted!==null&&prior!==null&&submitted>prior?submitted-prior:null,
    submittedNote:submitted===null?undefined:
      [(slot.medium==='Radio'?'Rep-submitted impressions per spot: ':'Submitted impressions per spot: ')+formatImpressionsPerSpot(submittedImpressions),
        slot.radioAudienceBasis,quote.note].filter(Boolean).join(' · '),
    priorNote:prior===null?undefined:
      ['Paid-order impressions per spot: '+formatImpressionsPerSpot(priorImpressions),slot.priorRateSource].filter(Boolean).join(' · '),
  };
}

export const documentedNegotiatedRate=(line:RegionsLine)=>line.rateApproval?.rate;

export function rankedAgreements(order:RegionsLine[],pricing?:RegionsOffers['orderPricing']) {
  const agreements=new Map<string,RegionsLine[]>();
  for(const line of order){
    const slotId=pricing?.[line.id]?.slotId;
    if(!slotId||!line.rateApproval||!line.start||!line.end)continue;
    const lines=agreements.get(slotId)??[];
    lines.push(line);
    agreements.set(slotId,lines);
  }
  return (slot:RankedSlot)=>{
    const {slotId,quoteStart,quoteEnd}=slot;
    if(!slotId||!quoteStart||!quoteEnd)return undefined;
    const matches=agreements.get(slotId)?.filter(line=>line.start<=quoteStart&&line.end>=quoteEnd)??[];
    const rate=matches[0]?.rateApproval?.rate;
    return matches.every(line=>line.rateApproval?.rate===rate)?rate:undefined;
  };
}

function sourceQuote(line:RegionsLine,options:RegionsOffers|undefined,slotId?:string) {
  if(!line.start||!line.end) return undefined;
  const hits=options?.quoted.filter(slot=>slot.medium===line.media&&slot.quoteStart&&slot.quoteEnd&&
    slot.quoteStart<=line.start&&slot.quoteEnd>=line.end&&(options.slotCatalogRevision?!!slotId&&slot.slotId===slotId:
    !!line.researchRowId&&slot.researchRowId===line.researchRowId&&slot.station===line.station));
  if(!hits?.length)return undefined;
  if(hits.length===1)return hits[0];
  const direct=hits.filter(slot=>
    slot.researchRowId===line.researchRowId&&!!line.researchRowId&&(!line.sourceId||slot.source===line.sourceId));
  if(direct.length===1)return direct[0];
  const [first]=hits;
  if(options?.slotCatalogRevision&&hits.every(slot=>slot.rate===first.rate&&slot.quote===first.quote&&
     slot.negotiated===first.negotiated&&slot.slot===first.slot&&slot.quoteStart===first.quoteStart&&slot.quoteEnd===first.quoteEnd))
    return first;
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
  const ask=line.rate;
  const target=!line.rateApproval&&prior!=null&&ask!=null&&ask>prior?prior:null;
  const negotiated=line.rateApproval?.rate??quote?.negotiated;
  const schedule=orderTime(line.days,line.program,line.days);
  const agreedHours=schedule.start===null?'':time(schedule.start)+(schedule.end===null?'':'-'+time(schedule.end));
  const usedHours=[line.days,agreedHours].filter(Boolean).join(' ');
  const quotedHours=quote?.slot||line.quotedHours;
  const isRadio=line.media==='Radio';
  const radioGenre=line.radioGenre||quote?.radioGenre||options?.radioGenres?.[broadcastCallsign(line.station)];
  const source=quote?.sourceName??line.source;
  const locator=quote?.locator??line.locator;
  return {original:line.rateApproval?.originalRate??quote?.quote,repQuote:quote?.rate??quote?.quote,negotiated,prior,target,
    program:isRadio?radioProgramLabel(line.program,line.radioRotation,radioGenre,line.radioTitle):line.program,
    quotedHours:isRadio?hoursAndFlight(quotedHours,quote?.quoteStart,quote?.quoteEnd):quotedHours,
    agreedHours:isRadio?hoursAndFlight(usedHours,line.start,line.end):usedHours,
    source,sourceLabel:!quote&&line.sourceYear?line.sourceYear+' '+(locator?.split(' · ')[0]||'order source'):source,
    locator,file:fileRow(quote?.source??line.sourceId,locator),
    priorLabel:!historical?.slotId&&options?.slotCatalogRevision?'Review slot link':'',
    priorSource:historical?.priorRateSource,targetLabel:line.rateApproval?'Approved':prior!=null&&ask!=null?'No increase':'',
  };
}

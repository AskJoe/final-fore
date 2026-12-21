import {orderLineCharges} from '@/lib/orders/metrics';
import {placementLabel} from '@/lib/orders/placement-label';
import {broadcastShortlist,isNewsOrSports} from '@/lib/orders/broadcast-shortlist';
import {radioSubmissions,type RadioSubmission} from '@/lib/orders/radio-submissions';
import {marketRadioGenres,savedRadioDetails} from '@/lib/orders/radio-display';
import type {OrderLine} from '@/lib/orders/store';
import type {SavedRationale} from '@/lib/order-assistant/order-rationale';
import type {HeatMapDataset} from './view/dataset';
import {newsSportsNegotiationReason,rankedCpms} from './regions-grid';

type Card = HeatMapDataset['cards'][number];
export type RankedSlot = Pick<Card,'id'|'medium'|'station'|'program'|'slot'|'format'|'audience'|'rate'|'quote'|'negotiated'|
  'priorRate'|'priorRateSource'|'priorRateId'|'priorImpressionsPerSpot'|'slotId'|'negotiationTarget'|'source'|'sourceName'|'locator'|'researchRowId'|'quoteStart'|'quoteEnd'> &
  {rank:number;needsNegotiation?:boolean;radioGenre?:string;radioSubmittedAudience?:number|null;radioAudienceBasis?:string;repContact?:{firm:string;name:string;email:string}};
export type RegionsOffers = {
  ranked:RankedSlot[];
  quoted:RankedSlot[];
  radioSubmissions?:RadioSubmission[];
  radioGenres?:Record<string,string>;
  orderPricing:Record<string,RankedSlot>;
  proposalPricing?:Record<string,RankedSlot>;
  slotCatalogRevision?:number;
  unavailable:('TV'|'Radio')[];
};
export type RegionsLine = ReturnType<typeof regionsLine>;
export type RegionsMarket = {
  id:string;
  region:string;
  title:string;
  orderId?:string;
  currentRevision?:number;
  proposalRevision?:number;
  rationale?:SavedRationale;
  current:RegionsLine[];
  proposed:RegionsLine[];
  digital:boolean;
};
export type RegionalMarketOffers={market:RegionsMarket;offers?:RegionsOffers};

export function negotiationPicks(offers?:RegionsOffers,includeCpmIncreases=true) {
  if(!offers)return [];
  const orderedSlots=new Set(Object.values(offers.orderPricing).map(slot=>slot.slotId));
  return offers.ranked.filter(slot=>slot.needsNegotiation||
    (!!slot.slotId&&orderedSlots.has(slot.slotId)&&!!slot.priorRateId&&
      (rateIncrease(slot)!==null||(includeCpmIncreases&&rankedCpms(slot).increase!==null))));
}

export function negotiationReason(slot:RankedSlot) {
  if(slot.needsNegotiation)return newsSportsNegotiationReason;
  return rateIncrease(slot)!==null
    ?'This shortlisted placement is on the Current Order and the quote exceeds its verified prior-year paid rate.'
    :'This shortlisted placement is on the Current Order and its submitted CPM exceeds its verified prior-year paid CPM.';
}

export function rateIncrease(slot:Pick<RankedSlot,'rate'|'priorRate'>) {
  return slot.rate!=null&&slot.priorRate!=null&&slot.rate>slot.priorRate?slot.rate-slot.priorRate:null;
}

export function regionsLine(line:OrderLine,year:number) {
  const {id,station,media,days,start,end,format,rate,quantity,rateApproval,source}=line;
  return {id,station,program:placementLabel(line,year),media,days,start,end,format,rate,quantity,rateApproval,
    ...savedRadioDetails(line),
    total:orderLineCharges(line).due,
    researchRowId:source?.researchRowId,
    quotedHours:String(source?.facts?.find(fact=>fact.label==='Schedule'||fact.label==='Daypart')?.value??''),
    source:source?.label,sourceId:source?.id,sourceYear:source?.year,
    locator:source?.locator};
}

function projectSlot(card:Card,rank=0):RankedSlot {
  const {id,medium,station,program,slot,format,audience,rate,quote,negotiated,priorRate,priorRateSource,priorRateId,priorImpressionsPerSpot,slotId,negotiationTarget,
    source,sourceName,locator,researchRowId,quoteStart,quoteEnd}=card;
  return {id,medium,station,program,slot,format,audience,rate,quote,negotiated,priorRate,priorRateSource,priorRateId,priorImpressionsPerSpot,slotId,negotiationTarget,
    source,sourceName,locator,researchRowId,quoteStart,quoteEnd,rank,
    ...(medium==='Radio'&&{
      radioGenre:card.radioDisplayGenre||card.genre,
      radioSubmittedAudience:card.submitted??card.quotedImpressionsPerSpot,
      radioAudienceBasis:card.submitted!=null?card.submittedBasis:'Submitted gross impressions divided by quoted spots',
    })};
}

function placementPrices(dataset:HeatMapDataset) {
  return Object.fromEntries(dataset.cards.filter(card=>card.id.startsWith('saved:')).map(card=>[card.id.slice(6),projectSlot(card)]));
}

export function regionsOffers(dataset:HeatMapDataset,proposed?:HeatMapDataset):RegionsOffers {
  const quoted=dataset.cards.filter(card=>!card.id.startsWith('saved:'));
  const orderPricing=placementPrices(dataset);
  const flight=dataset.order.start&&dataset.order.end?{start:dataset.order.start,end:dataset.order.end}:dataset.campaign;
  const {tv,radio}=broadcastShortlist(quoted,flight);
  const rank=(rows:Card[])=>rows.map((card,index)=>({...projectSlot(card,index+1),needsNegotiation:isNewsOrSports(card)}));
  return {ranked:[...rank(tv),...rank(radio)],quoted:quoted.map(card=>projectSlot(card)),orderPricing,
    radioSubmissions:radioSubmissions(quoted,flight,new Set(radio.map(card=>card.id))),
    radioGenres:marketRadioGenres(quoted.filter(card=>card.medium==='Radio').map(card=>({
      station:card.station,genre:card.radioDisplayGenre||card.genre,
    }))),
    proposalPricing:proposed?placementPrices(proposed):undefined,slotCatalogRevision:dataset.slotCatalogRevision,
    unavailable:dataset.research.unavailable};
}

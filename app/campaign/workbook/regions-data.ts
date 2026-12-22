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

const midRadioFlightReviewMarkets=new Set([
  'epic3-des-moines',
  'epic3-fort-wayne',
  'epic3-hill-knoxville',
]);

// The Katz samples cover the same hours as these paid rotations, with weekday
// inventory that includes their M/W/F schedules. Keep their original dates.
const omahaRenewalSamples:Record<string,string>={
  'beccba75-c722-50c1-ab8f-4d2eb23eea14':'Radio:87e414611c8148670df8d84a98fbdc037b0df43935ecc96e24bb4c92a5e38bf7:0',
  'c6c9445c-f922-5812-9df7-44560be3631f':'Radio:2c3b2d838e00b1daf09889bb1b5bf7600320702f3726f6adf156a3d62d1a5d4c:0',
};

export type RankedSlot = Pick<Card,'id'|'medium'|'station'|'program'|'slot'|'format'|'audience'|'rate'|'quote'|'negotiated'|
  'priorRate'|'priorRateSource'|'priorRateId'|'priorImpressionsPerSpot'|'slotId'|'negotiationTarget'|'source'|'sourceName'|'locator'|'researchRowId'|'quoteStart'|'quoteEnd'> &
  {rank:number;needsNegotiation?:boolean;radioGenre?:string;radioSubmittedAudience?:number|null;radioAudienceBasis?:string;
    radioRankingBasis?:string;radioQuoteDates?:string;radioQuoteStatus?:string;reviewOnly?:boolean;renewal?:boolean;
    repContact?:{firm:string;name:string;email:string}};
export type RegionsOffers = {
  ranked:RankedSlot[];
  quoted:RankedSlot[];
  radioSubmissions?:RadioSubmission[];
  radioNegotiationReview?:RankedSlot[];
  renewals?:RankedSlot[];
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

export function negotiationRows(offers?:RegionsOffers,mid=true) {
  const picks=negotiationPicks(offers,mid);
  if(!mid)return picks;
  const renewals=offers?.renewals??[];
  const renewalSlots=new Set(renewals.map(slot=>slot.slotId));
  return [...picks.filter(slot=>!renewalSlots.has(slot.slotId)),...(offers?.radioNegotiationReview??[]),...renewals];
}

export const negotiationLabel=(slot:RankedSlot)=>slot.renewal?'Renewal':slot.reviewOnly?'Review':slot.rank;

export function negotiationReason(slot:RankedSlot) {
  if(slot.renewal)return 'Renewal from the signed prior-year order. '+(
    slot.rate==null?'No submitted quote matches this daypart.':slot.radioQuoteStatus||'The current quote matches this placement.');
  if(slot.reviewOnly)return slot.radioQuoteStatus??'Submitted radio quote for review.';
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
      radioRankingBasis:card.basis||undefined,
    })};
}

function placementPrices(dataset:HeatMapDataset) {
  return Object.fromEntries(dataset.cards.filter(card=>card.id.startsWith('saved:')).map(card=>[card.id.slice(6),projectSlot(card)]));
}

function omahaRenewals(orderPricing:RegionsOffers['orderPricing'],quotes:RankedSlot[]):RankedSlot[] {
  const seen=new Set<string>();
  return Object.values(orderPricing).flatMap(saved=>{
    const {slotId,priorRateId,priorRate,priorRateSource,priorImpressionsPerSpot}=saved;
    if(!slotId||seen.has(slotId)||!priorRateId||priorRate==null)return [];
    seen.add(slotId);
    const linked=quotes.filter(quote=>quote.slotId===slotId&&quote.rate!=null);
    const matching=linked[0];
    const quote=matching&&linked.every(row=>row.rate===matching.rate&&row.slot===matching.slot&&
      row.quoteStart===matching.quoteStart&&row.quoteEnd===matching.quoteEnd)
      ?matching:!linked.length?quotes.find(row=>row.id===omahaRenewalSamples[priorRateId]):undefined;
    return [{...(quote??saved),id:'renewal:'+slotId,slotId,station:saved.station,program:saved.program,
      slot:quote?.slot??saved.slot,rank:0,renewal:true,priorRateId,priorRate,priorRateSource,priorImpressionsPerSpot,
      rate:quote?.rate??null,quote:quote?.quote??null,audience:quote?.audience??null,
      radioSubmittedAudience:quote?.radioSubmittedAudience,
      radioGenre:quote?.radioGenre||saved.radioGenre,
      radioQuoteStatus:saved.medium==='Radio'?(quote?quote.radioQuoteStatus:'No matching 2027 quote'):undefined}];
  });
}

export function regionsOffers(dataset:HeatMapDataset,proposed?:HeatMapDataset):RegionsOffers {
  const quoted=dataset.cards.filter(card=>!card.id.startsWith('saved:'));
  const orderPricing=placementPrices(dataset);
  const flight=dataset.order.start&&dataset.order.end?{start:dataset.order.start,end:dataset.order.end}:dataset.campaign;
  const {tv,radio}=broadcastShortlist(quoted,flight);
  const submissions=radioSubmissions(quoted,flight,new Set(radio.map(card=>card.id)));
  const byId=new Map(submissions.map(quote=>[quote.id,quote]));
  const withRadioQuote=(card:Card,rank=0)=>{
    const slot=projectSlot(card,rank);
    const quote=byId.get(card.id);
    if(!quote)return slot;
    const {quoteStart:start,quoteEnd:end,duration}=quote;
    const outside=start&&end&&(end<flight.start||start>flight.end);
    const quoteDates=[start,end].filter(Boolean).join(' – ');
    const status=[
      outside?'Needs new flight dates':!start||!end?'Quote dates needed':
        start>flight.start||end<flight.end?'Needs dates for the rest of the flight':'',
      duration&&duration!=='30 sec'?duration+' quote':'',
      quote.sourceType==='Radio rate card'?'Rate card · confirm inventory':'',
      !card.audience?'No matching audience estimate':'',
    ].filter(Boolean).join(' · ');
    return {...slot,radioQuoteDates:quoteDates,radioQuoteStatus:status};
  };
  const rank=(rows:Card[])=>rows.map((card,index)=>({...withRadioQuote(card,index+1),needsNegotiation:isNewsOrSports(card)}));
  const kansasCity=dataset.marketId==='epic3-kansas-city';
  const reviewFlightCoverage=midRadioFlightReviewMarkets.has(dataset.marketId);
  const orderedSlots=new Set(Object.values(orderPricing).map(slot=>slot.slotId));
  const radioNegotiationReview=kansasCity||reviewFlightCoverage?quoted.flatMap(card=>{
    const quote=byId.get(card.id);
    if(!quote||quote.ranked)return [];
    const needsFlightCoverage=!quote.quoteStart||!quote.quoteEnd||
      quote.quoteStart>flight.start||quote.quoteEnd<flight.end;
    const orderedRateIncrease=card.slotId&&orderedSlots.has(card.slotId)&&
      card.priorRateId&&card.priorRate!=null&&quote.rate>card.priorRate;
    const include=kansasCity?(isNewsOrSports(card)||orderedRateIncrease):needsFlightCoverage;
    if(!include)return [];
    const slot=withRadioQuote(card);
    return [{...slot,rate:quote.rate,reviewOnly:true,radioQuoteStatus:slot.radioQuoteStatus||'Submitted quote for review'}];
  }):[];
  return {ranked:[...rank(tv),...rank(radio)],quoted:quoted.map(card=>projectSlot(card)),orderPricing,
    ...(dataset.marketId==='epic3-omaha'&&{renewals:omahaRenewals(orderPricing,quoted.map(card=>withRadioQuote(card)))}),
    radioSubmissions:submissions,radioNegotiationReview,
    radioGenres:marketRadioGenres(quoted.filter(card=>card.medium==='Radio').map(card=>({
      station:card.station,genre:card.radioDisplayGenre||card.genre,
    }))),
    proposalPricing:proposed?placementPrices(proposed):undefined,slotCatalogRevision:dataset.slotCatalogRevision,
    unavailable:dataset.research.unavailable};
}

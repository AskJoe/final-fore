import {orderLineCharges} from '@/lib/orders/metrics';
import {placementLabel} from '@/lib/orders/placement-label';
import {broadcastShortlist,isNewsOrSports} from '@/lib/orders/broadcast-shortlist';
import {radioSubmissions,type RadioSubmission} from '@/lib/orders/radio-submissions';
import {marketRadioGenres,savedRadioDetails} from '@/lib/orders/radio-display';
import type {OrderLine} from '@/lib/orders/store';
import type {SavedRationale} from '@/lib/order-assistant/order-rationale';
import type {HeatMapDataset} from './view/dataset';
import {newsSportsNegotiationReason,rankedCpms} from './regions-grid';
import {reviewedRenewalQuotes} from './renewal-quotes';

type Card = HeatMapDataset['cards'][number];

const midRadioFlightReviewMarkets=new Set([
  'epic3-des-moines',
  'epic3-fort-wayne',
  'epic3-hill-knoxville',
]);

const midGroupedRadioMarkets=new Set([
  'epic3-denver',
  'epic3-omaha',
  'epic3-fort-wayne',
  'epic3-kansas-city',
  'epic3-des-moines',
]);

// Keep the previously bought KKFM and KCCY dayparts with the Colorado Springs radio picks.
const coloradoSpringsRadioRenewalSlots=new Set([
  '17ae3d6f-a4a3-4733-ada9-2afbd891e7bb',
  '68b2bf4c-1801-4241-997f-e25b38793962',
  '2ed5c94d-a78a-4779-a3e2-b94ee61051a7',
]);

export type RankedSlot = Pick<Card,'id'|'medium'|'station'|'program'|'slot'|'format'|'audience'|'rate'|'quote'|'negotiated'|
  'priorRate'|'priorRateSource'|'priorRateId'|'priorImpressionsPerSpot'|'slotId'|'negotiationTarget'|'source'|'sourceName'|'locator'|'researchRowId'|'quoteStart'|'quoteEnd'> &
  {rank:number;needsNegotiation?:boolean;radioGenre?:string;radioSubmittedAudience?:number|null;radioAudienceBasis?:string;
    radioRankingBasis?:string;radioQuoteDates?:string;radioQuoteStatus?:string;reviewOnly?:boolean;renewal?:boolean;
    renewalQuoteId?:string;
    repContact?:{firm:string;name:string;email:string}};
export type RegionsOffers = {
  ranked:RankedSlot[];
  quoted:RankedSlot[];
  radioSubmissions?:RadioSubmission[];
  radioNegotiationReview?:RankedSlot[];
  renewals?:RankedSlot[];
  groupRadioRenewals?:boolean;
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
  const pickedSlots=new Set(picks.map(slot=>slot.slotId));
  const renewals=(offers?.renewals??[]).filter(slot=>!pickedSlots.has(slot.slotId));
  const merged=new Set<string>();
  const reviews=(offers?.radioNegotiationReview??[]).map(review=>{
    const matches=renewals.filter(slot=>slot.renewalQuoteId===review.id);
    if(review.priorRate!=null||matches.length!==1)return review;
    const [{id,priorRateId,priorRate,priorRateSource,priorImpressionsPerSpot}]=matches;
    merged.add(id);
    return {...review,priorRateId,priorRate,priorRateSource,priorImpressionsPerSpot};
  });
  const additional=renewals.filter(slot=>!merged.has(slot.id));
  if(offers?.groupRadioRenewals){
    // A quote-review row with verified paid history belongs with its renewal
    // group. Keep its quote ID so the export keeps any buyer notes on it.
    return [...picks,
      ...reviews.filter(slot=>slot.priorRateId),
      ...additional.filter(slot=>slot.medium==='Radio'),
      ...reviews.filter(slot=>!slot.priorRateId),
      ...additional.filter(slot=>slot.medium==='TV'),
    ].map(slot=>{
      if(slot.medium!=='Radio')return slot;
      const status=slot.radioQuoteStatus??'';
      const radioQuoteStatus=slot.rate==null?'No matching 2027 quote · Need flight dates and inventory':
        /dates/i.test(status)||/inventory/i.test(status)?status:
        [status,slot.radioQuoteDates?'Confirm flight inventory':'Quote dates needed'].filter(Boolean).join(' · ');
      return {...slot,radioQuoteStatus};
    });
  }
  const preferredRadio=additional.filter(slot=>slot.slotId&&coloradoSpringsRadioRenewalSlots.has(slot.slotId));
  if(!preferredRadio.length)return [...picks,...reviews,...additional];
  const remainingRadio=additional.filter(slot=>slot.medium==='Radio'&&!preferredRadio.includes(slot));
  return [...picks,...reviews,...preferredRadio,...remainingRadio,...additional.filter(slot=>slot.medium==='TV')];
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

function orderRenewals(dataset:HeatMapDataset,orderPricing:RegionsOffers['orderPricing'],quotes:RankedSlot[]):RankedSlot[] {
  const seen=new Set<string>();
  return Object.entries(orderPricing).flatMap(([lineId,saved])=>{
    const {slotId,priorRateId,priorRate,priorRateSource,priorImpressionsPerSpot}=saved;
    if(!slotId||seen.has(slotId)||!priorRateId||priorRate==null||(dataset.krista.picks['saved:'+lineId]?.spots??0)<=0)return [];
    seen.add(slotId);
    const linked=quotes.filter(quote=>quote.slotId===slotId&&quote.rate!=null);
    const matching=linked[0];
    const quote=matching&&linked.every(row=>row.rate===matching.rate&&row.slot===matching.slot&&
      row.quoteStart===matching.quoteStart&&row.quoteEnd===matching.quoteEnd)
      ?matching:!linked.length?quotes.find(row=>row.id===reviewedRenewalQuotes[priorRateId]):undefined;
    const submitted=quote?.radioSubmittedAudience;
    const placeholderAudience=submitted===1&&(quote?.audience??0)>1;
    return [{...(quote??saved),id:'renewal:'+slotId,slotId,station:saved.station,program:saved.program,
      slot:quote?.slot??saved.slot,rank:0,renewal:true,priorRateId,priorRate,priorRateSource,priorImpressionsPerSpot,
      renewalQuoteId:quote?.id,
      rate:quote?.rate??null,quote:quote?.quote??null,audience:quote?.audience??null,
      radioSubmittedAudience:placeholderAudience?undefined:submitted,
      radioGenre:quote?.radioGenre||saved.radioGenre,
      radioQuoteStatus:saved.medium==='Radio'?(quote?[quote.radioQuoteStatus,placeholderAudience?'No comparable submitted audience':''].filter(Boolean).join(' · '):'No matching 2027 quote'):undefined}];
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
      card.tieredQuote===false?'':outside?'Needs new flight dates':!start||!end?'Quote dates needed':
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
    const needsFlightCoverage=card.tieredQuote!==false&&(!quote.quoteStart||!quote.quoteEnd||
      quote.quoteStart>flight.start||quote.quoteEnd<flight.end);
    const orderedRateIncrease=card.slotId&&orderedSlots.has(card.slotId)&&
      card.priorRateId&&card.priorRate!=null&&quote.rate>card.priorRate;
    const include=kansasCity?(isNewsOrSports(card)||orderedRateIncrease):needsFlightCoverage;
    if(!include)return [];
    const slot=withRadioQuote(card);
    return [{...slot,rate:quote.rate,reviewOnly:true,radioQuoteStatus:slot.radioQuoteStatus||'Submitted quote for review'}];
  }):[];
  return {ranked:[...rank(tv),...rank(radio)],quoted:quoted.map(card=>projectSlot(card)),orderPricing,
    renewals:orderRenewals(dataset,orderPricing,quoted.map(card=>withRadioQuote(card))),
    ...(midGroupedRadioMarkets.has(dataset.marketId)&&{groupRadioRenewals:true}),
    radioSubmissions:submissions,radioNegotiationReview,
    radioGenres:marketRadioGenres(quoted.filter(card=>card.medium==='Radio').map(card=>({
      station:card.station,genre:card.radioDisplayGenre||card.genre,
    }))),
    proposalPricing:proposed?placementPrices(proposed):undefined,slotCatalogRevision:dataset.slotCatalogRevision,
    unavailable:dataset.research.unavailable};
}

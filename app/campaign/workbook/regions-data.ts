import {orderLineCharges} from '@/lib/orders/metrics';
import {placementLabel} from '@/lib/orders/placement-label';
import type {OrderLine} from '@/lib/orders/store';
import type {SavedRationale} from '@/lib/order-assistant/order-rationale';
import type {HeatMapDataset} from './view/dataset';

type Card = HeatMapDataset['cards'][number];
export type RankedSlot = Pick<Card,'id'|'medium'|'station'|'program'|'slot'|'format'|'audience'|'rate'|'quote'|'negotiated'|
  'priorRate'|'priorRateSource'|'priorRateId'|'slotId'|'negotiationTarget'|'source'|'sourceName'|'locator'|'researchRowId'|'quoteStart'|'quoteEnd'> & {rank:number};
export type RegionsOffers = {
  ranked:RankedSlot[];
  quoted:RankedSlot[];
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

export function regionsLine(line:OrderLine,year:number) {
  const {id,station,media,days,start,end,format,rate,quantity,rateApproval,source}=line;
  return {id,station,program:placementLabel(line,year),media,days,start,end,format,rate,quantity,rateApproval,
    total:orderLineCharges(line).due,
    researchRowId:source?.researchRowId,
    quotedHours:String(source?.facts?.find(fact=>fact.label==='Schedule'||fact.label==='Daypart')?.value??''),
    source:source?.label,sourceId:source?.id,sourceYear:source?.year,
    locator:source?.locator};
}

function projectSlot(card:Card,rank=0):RankedSlot {
  const {id,medium,station,program,slot,format,audience,rate,quote,negotiated,priorRate,priorRateSource,priorRateId,slotId,negotiationTarget,
    source,sourceName,locator,researchRowId,quoteStart,quoteEnd}=card;
  return {id,medium,station,program,slot,format,audience,rate,quote,negotiated,priorRate,priorRateSource,priorRateId,slotId,negotiationTarget,
    source,sourceName,locator,researchRowId,quoteStart,quoteEnd,rank};
}

function placementPrices(dataset:HeatMapDataset) {
  return Object.fromEntries(dataset.cards.filter(card=>card.id.startsWith('saved:')).map(card=>[card.id.slice(6),projectSlot(card)]));
}

export function regionsOffers(dataset:HeatMapDataset,proposed?:HeatMapDataset):RegionsOffers {
  const quoted=dataset.cards.filter(card=>!card.id.startsWith('saved:'));
  const orderPricing=placementPrices(dataset);
  const ranked=(['TV','Radio'] as const).flatMap(medium=>{
    const seen=new Set<string>();
    return quoted.filter(card=>card.medium===medium&&card.audience!=null&&card.audience>0).sort((a,b)=>
      (b.audience??0)-(a.audience??0)||Number(b.status==='Eligible')-Number(a.status==='Eligible')||
      a.station.localeCompare(b.station)||a.id.localeCompare(b.id)).filter(card=>{
      const slot=dataset.slotCatalogRevision?card.slotId??card.researchRowId??card.id:
        JSON.stringify([card.station,card.program,card.days,card.start,card.end,card.format,card.quoteStart,card.quoteEnd]);
      if(seen.has(slot))return false;
      seen.add(slot);
      return true;
    }).slice(0,15).map((card,index)=>projectSlot(card,index+1));
  });
  return {ranked,quoted:quoted.map(card=>projectSlot(card)),orderPricing,
    proposalPricing:proposed?placementPrices(proposed):undefined,slotCatalogRevision:dataset.slotCatalogRevision,
    unavailable:dataset.research.unavailable};
}

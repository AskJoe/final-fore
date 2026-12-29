import {excludedRadioFormat} from './broadcast-shortlist';
import type {HeatMapDataset} from './heat-map-dataset';

type Card = HeatMapDataset['cards'][number];
type Flight = {start:string;end:string};

export function radioSubmissions(cards:Card[],flight:Flight,rankedIds:Set<string>) {
  return cards.flatMap(card=>{
    if(card.medium!=='Radio'||!card.researchRowId||card.id.startsWith('saved:')||card.rate==null)return [];
    const reasons:string[]=[];
    const outsideFlight=Boolean(card.quoteStart&&card.quoteEnd&&
      (card.quoteEnd<flight.start||card.quoteStart>flight.end));
    if(card.tieredQuote!==false){
      if(outsideFlight)reasons.push('Quote dates fall outside the campaign flight.');
      else if(!card.quoteStart||!card.quoteEnd)reasons.push('Confirm the dates covered by the quoted price.');
      else if(card.quoteStart>flight.start||card.quoteEnd<flight.end)reasons.push('Confirm prices for the rest of the campaign flight.');
    }
    if(card.sourceType==='Radio rate card')reasons.push('Confirm available spots at the rate-card price.');
    const audience=card.quotedImpressionsPerSpot??card.submitted;
    const basis=card.submittedBasis||card.book;
    if(!audience)reasons.push('The quote has no audience estimate for this rotation.');
    if(card.sourceType==='Cumulus schedule'&&/AutoStage/i.test(basis))
      reasons.push('DTS AutoStage is an in-car listening estimate.');
    const duration=card.format?.match(/^:?(\d+)\s*(?:s|sec(?:onds?)?)?$/i)?.[1];
    if(duration&&Number(duration)!==30)
      reasons.push('This price is for a '+duration+'-second spot. Confirm the :30 price.');
    if(excludedRadioFormat(card.genre))reasons.push('Station format is excluded by the radio selection rules.');
    return [{id:card.id,quoteRowId:card.researchRowId,station:card.station,daypart:card.slot||card.program,
      duration:duration?duration+' sec':card.format,rate:card.rate,quoteStart:card.quoteStart,quoteEnd:card.quoteEnd,
      audience,audienceMetric:card.quotedImpressionsPerSpot?'Quoted imps / spot':'Submitted AQH',
      basis,sourceId:card.source,sourceName:card.sourceName,
      sourceType:card.sourceType,ranked:rankedIds.has(card.id),reasons}];
  });
}

export type RadioSubmission = ReturnType<typeof radioSubmissions>[number];

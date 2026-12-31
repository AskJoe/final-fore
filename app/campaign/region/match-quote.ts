export {numberParts,clientVersionNumber,proposedNumber,clientPdfFilename,unsentCopy} from '../../../lib/orders/client-version';
export {scaleImpressions} from '../../../lib/orders/broadcast-delivery';
export {splitInclusiveBudget} from '../../../lib/orders/metrics';
export {programRates} from '../../../lib/orders/program-rates';
export {quoteScheduleWindow,editableQuoteWindow} from '../../../lib/orders/quote-flight';
export {flightSlots,endForWeeks,planFlight,flightError} from './flight-edit';
export {rangeEligible,compatibleSources,rangeClock,summarizeRange} from './time-range';
type Link={key?:string;source?:string;slot?:string;reviewed?:string};
type Offer={key:string;medium:string;id:string;researchRowId?:string;slotId?:string;quoteStart?:string;quoteEnd?:string;tieredQuote?:boolean;rate?:number|null;audience?:number|null};
// Use an exact source or a reviewed slot. Multiple submissions can represent
// the same slot. Never apply conflicting approvals or mix pricing periods.
export function matchQuote(link:Link|undefined,media:string,start:string,end:string,cards:Offer[]){
 if(!link)return;
 if(link.key)return link.key;
 const options=cards.filter(q=>q.medium===media&&(!q.tieredQuote||
   (!q.quoteStart||q.quoteStart<=start)&&(!q.quoteEnd||q.quoteEnd>=end)));
 const candidates=[options.filter(q=>link.source&&q.researchRowId===link.source),
  options.filter(q=>link.reviewed&&q.id===link.reviewed),options.filter(q=>link.slot&&q.slotId===link.slot)];
 const matches=candidates.find(group=>group.length);
 if(!matches)return;
 const first=matches[0];
 if(matches.every(q=>q.rate===first.rate&&q.audience===first.audience&&
   q.quoteStart===first.quoteStart&&q.quoteEnd===first.quoteEnd))return first.key;
}

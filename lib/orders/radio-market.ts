import directory from '../../data/nielsen-spring-2026.json';

export function radioMarket(id:string,orderYear:number){
 const entries: {code:string;metro:string;type:string;reports:number;page:number}[] =
   orderYear===directory.year+1?directory.markets[id as keyof typeof directory.markets]??[]:[];
 const seasonal=entries.length>0&&entries.every(e=>e.reports===2);
 const labels:Record<string,string>={PPM:'portable people meter','12S':'continuous diary','2A':'two-book diary average','2S':'standard diary'};
 return {marketId:id,source:directory.url,edition:directory.edition,entries,seasonal,
  status:entries.length===0?'unverified':entries.length>1?'multiple':'listed',
  summary:entries.length?entries.map(e=>e.metro+' · '+e.code+' · '+e.type+' '+labels[e.type]+' · '+e.reports+' reports/year').join(' / '):
   'Radio geography unverified. Check the source market internally before requesting a book.',
  guidance:seasonal?'Use standalone Spring for pricing when March is unavailable. Do not request monthly books. Compare individual seasons separately.':
   entries.length?'Use March for pricing. Compare other books separately.':'No inferred survey schedule.'};
}

export type Offer={station:string;slot:string;rateCents:number;flight:string;source:string;locator:string};
export function followUp(terms:string,notes:string){
 const text=terms+' '+notes;
 if(/already (?:asked|contacted)|emailed (?:the )?rep|asking .{0,40}(?:lower|rate)|awaiting (?:reply|response)|negotiation underway/i.test(text))
  return 'Negotiation underway';
 if(/identify .{0,30}(?:available|sundays)|clearance needed|confirm .{0,20}dates/i.test(text))return 'Booking clearance';
 if(/quote needed|request .{0,50}spots|rate pending|negotiate/i.test(text))return 'Negotiation target';
 if(/confirmed rate|rate confirmed|accepted rate|negotiated rate/i.test(text))return 'Agreed rate';
 if(/submitted|rate offer/i.test(terms))return 'Submitted offer';
 return 'Internal review';
}

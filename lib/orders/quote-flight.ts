type Flight = {start:string;end:string};
type Quote = {quoteStart?:string|null;quoteEnd?:string|null;tieredQuote?:boolean};

// Compare prices for the same submitted placement before filtering periods by flight.
// Repeated columns, audience changes and CPM differences do not make a rate tier.
export function hasTieredRates(periods:unknown):boolean {
  if (!Array.isArray(periods)) return false;
  const prices=new Set<number>();
  for (const period of periods) {
    const rate=period?.rate?.value;
    if (typeof rate==='number' && Number.isFinite(rate) && rate>=0) prices.add(Math.round(rate*100));
  }
  return prices.size>1;
}

export function pricePeriod(facts?:readonly {label:string;value:unknown}[]):Quote|undefined {
  const field=(label:string)=>facts?.find(f=>f.label===label)?.value;
  const marker=field('Tiered pricing');
  if (marker===undefined) {
    // Previously saved orders carried the original rate list without the marker.
    const raw=field('All quoted periods');
    if (typeof raw!=='string') return;
    try { if (!hasTieredRates(JSON.parse(raw))) return; }
    catch { return; }
  } else if (marker!=='yes') return;
  return {tieredQuote:true,quoteStart:String(field('Selected period start')??''),
    quoteEnd:String(field('Selected period end')??'')};
}

// Avail dates describe the rep's proposed schedule. Only a pricing period
// restricts when a spot rate can be used.
export function quoteScheduleWindow(flight:Flight, quote:Quote):Flight {
  if (!quote.tieredQuote) return flight;
  return {
    start:quote.quoteStart && quote.quoteStart>flight.start ? quote.quoteStart : flight.start,
    end:quote.quoteEnd && quote.quoteEnd<flight.end ? quote.quoteEnd : flight.end,
  };
}

// Extend rows that were clipped to an avail on insertion. Preserve any
// separately dated order line and let the caller decide when to save edits.
export function editableQuoteWindow(flight:Flight, saved:Flight, quote:Quote):Flight {
  if (quote.tieredQuote!==false || !quote.quoteStart || !quote.quoteEnd) return saved;
  const oldWindow=quoteScheduleWindow(flight,{...quote,tieredQuote:true});
  return saved.start===oldWindow.start && saved.end===oldWindow.end ? flight : saved;
}

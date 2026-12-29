type Flight = {start:string;end:string};
type Quote = {quoteStart?:string|null;quoteEnd?:string|null;tieredQuote?:boolean};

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

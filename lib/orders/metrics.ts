import type { OrderLine } from './store';

// For an explicitly fee-inclusive budget, allocate the remainder to the fee.
// Ordinary net quotes still use orderLineCharges.
export function splitInclusiveBudget(cap: number, bps: number) {
  if (!Number.isSafeInteger(cap * 10000) || cap < 0 || !Number.isInteger(cap) ||
      !Number.isInteger(bps) || bps < 0 || bps > 10000) throw new RangeError('Invalid inclusive budget or fee');
  const base = Math.round(cap * 10000 / (10000 + bps));
  return {base,fee:cap-base};
}

export function isBroadcastPlacement(line: Pick<OrderLine, 'media'>) {
  return line.media === 'TV' || line.media === 'Radio';
}

type PricedLine = Pick<OrderLine, 'noCharge' | 'amount' | 'rate' | 'quantity' | 'feeBasisPoints' | 'inclusiveCapCents'>;

export function orderLineCharges(line: PricedLine) {
  const media = line.noCharge ? 0 : line.amount ??
    (line.rate != null && line.quantity != null ? line.rate * line.quantity : null);
  const split = !line.noCharge && line.inclusiveCapCents!=null && line.feeBasisPoints!=null
    ? splitInclusiveBudget(line.inclusiveCapCents,line.feeBasisPoints) : null;
  const fee = media === null ? null : split && split.base===media ? split.fee :
    Math.round(media * (line.feeBasisPoints ?? 0) / 10000);
  return { media, fee, due: media === null || fee === null ? null : media + fee };
}

export function orderMediaBreakdown(lines: Pick<OrderLine, 'media' | keyof PricedLine>[]) {
  const totals = { broadcast: { amount: 0, priced: 0, unpriced: 0 }, digital: { amount: 0, priced: 0, unpriced: 0 } };
  for (const line of lines) {
    const bucket = totals[isBroadcastPlacement(line) ? 'broadcast' : 'digital'];
    const due = orderLineCharges(line).due;
    if (due === null) bucket.unpriced++;
    else {
      bucket.amount += due;
      bucket.priced++;
    }
  }
  return totals;
}

export function orderMediaTotals(lines: Parameters<typeof orderMediaBreakdown>[0]) {
  const {broadcast,digital}=orderMediaBreakdown(lines);
  return {broadcast:broadcast.amount,digital:digital.amount};
}

export function calculatedOrderCpm(line: Pick<OrderLine,'rate'|'quantity'|'amount'|'impressions'|'audience'|'noCharge'>): number | null {
  const amount=line.noCharge ? 0 : line.amount ?? (line.rate != null && line.quantity != null ? line.rate*line.quantity : null);
  const value=amount != null && line.impressions != null && line.impressions>0
    ? amount*1000/line.impressions
    : line.rate != null && line.audience != null && line.audience>0 ? (line.noCharge?0:line.rate)*1000/line.audience : null;
  return value!==null && Number.isFinite(value) && value>=0 ? Math.round(value) : null;
}

export function replaceResearchLine(target:OrderLine,quote:OrderLine):OrderLine {
  const digital = quote.media === 'Digital';
  const quantity = digital ? quote.quantity ?? target.quantity : target.quantity ?? quote.quantity;
  const scheduleChanged = !digital && quantity !== quote.quantity;
  const next = { ...quote, id: target.id, marketId: target.marketId, quantity,
    start: digital ? quote.start : target.start || quote.start, end: digital ? quote.end : target.end || quote.end,
    ...(scheduleChanged && { amount: null, impressions: quote.audience != null && quantity != null ? quote.audience * quantity : null }),
    ...(scheduleChanged && quote.media === 'Radio' && quote.spotsPerWeek != null &&
      { weeks: target.weeks ?? quote.weeks, spotsPerWeek: target.spotsPerWeek ?? null }) };
  return {...next,calculatedCpm:calculatedOrderCpm(next)};
}

export function spreadsheetScheduleChanges(line: OrderLine, changes: Partial<OrderLine>): Partial<OrderLine> {
  const next = { ...line, ...changes };
  if (('spotsPerWeek' in changes || 'weeks' in changes) && next.spotsPerWeek != null && next.weeks != null) {
    const scheduledSpots = Math.round(next.spotsPerWeek * next.weeks);
    if (scheduledSpots !== line.quantity) changes = { ...changes, quantity: scheduledSpots };
  }
  const spots = 'quantity' in changes ? changes.quantity : line.quantity;
  if ('quantity' in changes || 'audience' in changes) {
    // Preserve a booked measurement when only the rate or a text field changes.
    const impressions = next.audience != null && spots != null ? next.audience * spots : null;
    if (impressions != null || 'quantity' in changes) changes = { ...changes, impressions };
  }
  if (line.spotAssignments && ['quantity','weeks','spotsPerWeek','start','end','days','media'].some(key=>key in changes))
    changes={...changes,spotAssignments:undefined};
  if (line.rateApproval && changes.rate!==undefined && changes.rate!==line.rate)
    changes={...changes,rateApproval:undefined};
  return changes;
}

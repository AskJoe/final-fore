import {recount} from './broadcast-delivery';
import type { OrderLine } from './store';

function mediaFee(media: number, bps: number) {
  return Math.round(media * bps / 10000);
}

export function splitInclusiveBudget(cap: number, bps: number, basis?: OrderLine['feeBasis']) {
  if (!Number.isSafeInteger(cap * 10000) || cap < 0 || !Number.isInteger(cap) ||
      !Number.isInteger(bps) || bps < 0 || bps > 10000) throw new RangeError('Invalid inclusive budget or fee');
  // Preserve historical orders explicitly contracted on a client-budget basis.
  if (basis === 'client-budget') {
    const fee = mediaFee(cap, bps);
    return {base: cap - fee, fee};
  }
  const preciseMedia = cap * 10000 / (10000 + bps);
  const base = Math.round(preciseMedia);
  const fee = mediaFee(base, bps);
  if (base + fee === cap) return {base, fee};

  // Some caps cannot be reached with a whole-cent media input. Apply the
  // rate before rounding media. An exact half-cent tie goes to media only.
  const tie = (cap * bps) % (10000 + bps) * 2 === 10000 + bps;
  return {base, fee: tie ? Math.floor(preciseMedia * bps / 10000) : mediaFee(preciseMedia, bps)};
}

export function isBroadcastPlacement(line: Pick<OrderLine, 'media'>) {
  return line.media === 'TV' || line.media === 'Radio';
}

type PricedLine = Pick<OrderLine, 'noCharge' | 'amount' | 'rate' | 'quantity' | 'feeBasisPoints' | 'feeBasis' | 'inclusiveCapCents'>;

export function orderLineCharges(line: PricedLine) {
  const media = line.noCharge ? 0 : line.amount ??
    (line.rate != null && line.quantity != null ? line.rate * line.quantity : null);
  const split = !line.noCharge && line.inclusiveCapCents!=null && line.feeBasisPoints!=null
    ? splitInclusiveBudget(line.inclusiveCapCents,line.feeBasisPoints,line.feeBasis) : null;
  const fee = media === null ? null : split && split.base===media ? split.fee :
    mediaFee(media, line.feeBasisPoints ?? 0);
  return { media, fee, due: media === null || fee === null ? null : media + fee };
}

export function orderMediaTotals(lines: Pick<OrderLine, 'media' | keyof PricedLine>[]) {
  const totals = { broadcast: 0, digital: 0 };
  for (const line of lines) {
    const bucket = isBroadcastPlacement(line) ? 'broadcast' : 'digital';
    totals[bucket] += orderLineCharges(line).due ?? 0;
  }
  return totals;
}

export function calculatedOrderCpm(line: Pick<OrderLine,'rate'|'quantity'|'amount'|'impressions'|'audience'|'noCharge'>): number | null {
  const amount=line.noCharge ? 0 : line.amount ?? (line.rate != null && line.quantity != null ? line.rate*line.quantity : null);
  const value=amount != null && line.impressions != null && line.impressions>0
    ? amount*1000/line.impressions
    : line.rate != null && line.audience != null && line.audience>0 ? (line.noCharge?0:line.rate)*1000/line.audience : null;
  return value!==null && Number.isFinite(value) && value>=0 ? Math.round(value) : null;
}

export function withBroadcastDelivery(line:OrderLine):OrderLine {
  if (!isBroadcastPlacement(line)||line.impressions!=null||!line.quantity) return line;
  const next={...line,...recount(line,line.quantity)};
  return next.impressions?{...next,calculatedCpm:calculatedOrderCpm(next)}:line;
}

export function replaceResearchLine(target:OrderLine,quote:OrderLine):OrderLine {
  const digital = quote.media === 'Digital';
  const quantity = digital ? quote.quantity ?? target.quantity : target.quantity ?? quote.quantity;
  const scheduleChanged = !digital && quantity !== quote.quantity;
  const next = { ...quote, id: target.id, marketId: target.marketId, quantity,
    start: digital ? quote.start : target.start || quote.start, end: digital ? quote.end : target.end || quote.end,
    ...(scheduleChanged && { amount: null, ...recount(quote,quantity) }),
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
  if (isBroadcastPlacement(line) && ('impressions' in changes || 'audience' in changes && changes.audience!==line.audience)) {
    if (line.impressionBasis) changes={...changes,impressionBasis:undefined};
    if (!('impressions' in changes) && next.audience!=null && spots!=null)
      changes={...changes,impressions:next.audience*spots};
  } else if ('quantity' in changes && isBroadcastPlacement(line)) {
    changes={...changes,...recount(line,spots??null)};
  } else if ('quantity' in changes || 'audience' in changes) {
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

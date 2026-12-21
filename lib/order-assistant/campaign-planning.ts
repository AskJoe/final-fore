import { validOrderDate } from '../orders/dates';
import { isNewsOrSports,negotiationRule,radioProgramRule,tvProgramRule } from '../orders/broadcast-shortlist';

export type Medium = 'TV' | 'Radio';
export type MediaFilter = Medium | 'Both';
export type Flight = { start: string; end: string };
export type RadioPattern = 'unconfirmed' | 'dominant' | 'fragmented';
export type RadioStrategy = 'standard' | 'presence' | 'stronger';
export type Spot = {
  id: string;
  slotId?: string;
  quoteRowId?: string;
  station: string;
  program: string;
  genre?: string;
  medium: Medium;
  slot: string;
  format: string;
  days: number[];
  start: number;
  end: number;
  audience: number;
  rate: number | null;
  cpm: number | null;
  priorRate: number | null;
  priorCpm: number | null;
  priorRateSource?: string;
  negotiationRate: number | null;
  needsNegotiation: boolean;
  approved: boolean;
  status: string;
  quoteStart: string | null;
  quoteEnd: string | null;
  source: string;
  locator: string;
  book: string;
  quality: number;
  onOrder: boolean;
  onPriorOrder?: boolean;
  ratingVerified: boolean;
  quotedSpotsPerWeek: number | null;
  cpmTargetRate: number | null;
  sourceType?: string;
  ratingsEvidence?: 'Matched'|'Submitted, unsuitable'|'No matching submission';
  pricingReview?: string;
  priceAction?: 'Hold'|'Review'|'Negotiate'|'Consider';
  cpmBenchmark?: {cents:number;basis:string;samples?:number};
};

export const campaignBuyingRules = [
  tvProgramRule,
  radioProgramRule,
  negotiationRule,
  'Wait for agreed rates, then recalculate CPMs and compare the buying mix.',
  'Keep prior purchases in review even when outside the new shortlist. For radio, review the 6 a.m.–7 p.m. hourly ranker, prioritize Classic Rock, News/Talk and Sports, and exclude documented NPR, Spanish-language and Top 40/CHR formats.',
  'Compare CPM against the same prior buy first, then comparable station and market benchmarks. A benchmark is not a paid rate. Compare the weighted CPM for a changed run-day rotation and review political-window exceptions with Sarah.',
  'Radio: Buy at most one spot per hour in a continuous window. In a top-one-or-two daypart with a clear ratings leader and a good CPM, use two per day in a three-hour window or three in a five-hour window, Monday through Friday.',
  'When several stations have similar audiences and good CPMs, spread across two or three stations. Start at two per day Monday, Wednesday and Friday. In five hours, use two or three. Use Tuesday and Thursday to fill gaps. Use Monday, Tuesday, Thursday and Friday only for a stronger station with a good CPM.',
  'For consistent presence on a tight budget, use one per day Monday through Friday. For Tuesday and Thursday gap coverage, two per day gives four per week. Keep short or split windows in buyer review.',
];

export function intersectFlight(flight: Flight | null, start: string | null, end: string | null): Flight | null {
  if (!flight || !start || !end || !validOrderDate(start) || !validOrderDate(end)) return null;
  const from = start > flight.start ? start : flight.start;
  const through = end < flight.end ? end : flight.end;
  return from <= through ? { start: from, end: through } : null;
}

export function coversFlight(flight: Flight | null, start: string | null, end: string | null) {
  return Boolean(flight && start && end && validOrderDate(start) && validOrderDate(end) && start <= flight.start && end >= flight.end);
}

const weekdays = [0, 1, 2, 3, 4];
const stack = [0, 2, 4];
const gaps = [1, 3];
const byAudience = (a: Spot, b: Spot) => b.audience - a.audience || a.station.localeCompare(b.station) || a.id.localeCompare(b.id);
const clock = 60;
const stationKey = (spot: Spot) => spot.station.trim().toLowerCase();
const alignedHours = (spot: Spot) => Math.floor((spot.end - spot.start) / clock);
export const radioDailyCap = (hours: number) => Math.min(hours, hours >= 5 ? 3 : hours >= 3 ? 2 : 1);
const overlaps = (a: Spot, b: Spot) => a.start < b.end && b.start < a.end;

export function rankSpots(spots: Spot[], limit: number, useSlotIds = false) {
  const seen = new Set<string>();
  return [...spots].sort((a, b) => b.audience - a.audience || Number(b.status === 'Eligible') - Number(a.status === 'Eligible') || byAudience(a, b))
    .filter(spot => {
      const key = useSlotIds?spot.slotId??spot.quoteRowId??spot.id:
        JSON.stringify([stationKey(spot), spot.program.trim().toLowerCase(), spot.start, spot.end, spot.days, spot.format]);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, limit);
}

export function selectedOfferTotal(ids: readonly string[], offers: readonly Pick<Spot,'id'|'rate'>[]) {
  const rates=new Map(offers.map(offer=>[offer.id,offer.rate]));
  const total={amount:0,priced:0,unpriced:0};
  for (const id of new Set(ids)) {
    const rate=rates.get(id);
    if (rate==null) total.unpriced++;
    else {
      total.amount+=rate;
      total.priced++;
    }
  }
  return total;
}

function daysInFlight(flight: Flight, days: number[]) {
  const from = Date.parse(flight.start);
  const through = Date.parse(flight.end);
  let count = 0;
  for (let date = from; date <= through; date += 86400000) {
    if (days.includes((new Date(date).getUTCDay() + 6) % 7)) count++;
  }
  return count;
}

export function planMix(spots: Spot[], flight: Flight | null, options: {
  enabled: boolean;
  radioPattern: RadioPattern;
  radioStrategy: RadioStrategy;
  radioBudget: number | null;
  minRadioMinutes: number;
  minRadioSpots?: number;
  flags: Record<string, number>;
  sarahScheduling?: boolean;
}) {
  const recommendations: { spotId: string; action: string; reason: string; days?: number[]; perDay?: number;
    total?: number; cost?: number; impressions?: number }[] = [];
  const needsNegotiation = (spot: Spot) => (options.flags[spot.id] ?? 0) > 0 || spot.needsNegotiation;
  const pendingTv = (spot: Spot) => !spot.approved || needsNegotiation(spot) || !spot.ratingVerified || spot.status!=='Eligible';
  // Bring unresolved quotes to the front of the review. Compare cleared offers by CPM.
  const tv = spots.filter(spot => spot.medium === 'TV').sort((a,b) =>
    Number(pendingTv(b))-Number(pendingTv(a)) || (a.cpm ?? Infinity)-(b.cpm ?? Infinity) || byAudience(a,b));
  const tvPending = tv.some(pendingTv);
  const tvKept: Spot[] = [];
  const favoredRadio=(spot:Spot)=>isNewsOrSports(spot)||/\bclassic rock\b/i.test(spot.genre??'');
  const candidateRadio = [...spots].sort((a,b) => (options.sarahScheduling?Number(favoredRadio(b))-Number(favoredRadio(a)):0)||
    (a.cpm ?? Infinity) - (b.cpm ?? Infinity) || byAudience(a,b))
    .filter(spot => spot.medium === 'Radio');
  const kept: { spot: Spot; days: number[] }[] = [];
  let committed = 0;
  // A published policy is required before generating spot counts. Options from
  // this planner describe a proposed mix, so existing saved lines are never counted twice.
  for (const spot of [...tv, ...candidateRadio]) {
    const note = (action: string, reason: string) => recommendations.push({ spotId: spot.id, action, reason });
    if (!options.enabled) { note('Review', 'No broadcast planning rules are published for this client.'); continue; }
    if(options.sarahScheduling&&(!spot.ratingVerified||!coversFlight(flight,spot.quoteStart,spot.quoteEnd))){
      const checks=[...(!spot.ratingVerified?[spot.ratingsEvidence==='Submitted, unsuitable'?'Submitted ratings need a matching book, demo and window.':'No matching verified ratings record for this window.']:[]),
        ...(!coversFlight(flight,spot.quoteStart,spot.quoteEnd)?[spot.quoteStart&&spot.quoteEnd?'Submitted price covers only part of the selected flight.':'The submitted price lacks a usable flight date.']:[])];
      note('Verify',checks.join(' '));continue;
    }
    if (spot.needsNegotiation) {
      note('Negotiate', spot.pricingReview??'Confirm the agreed rate before comparing the buying mix.'); continue;
    }
    if (!flight || spot.status !== 'Eligible' || !coversFlight(flight, spot.quoteStart, spot.quoteEnd)) {
      note('Verify', 'Verify the audience, schedule and quote for the full market flight.'); continue;
    }
    if ((options.flags[spot.id] ?? 0) > 0) {
      note('Negotiate', 'Keep on the audience list. Wait for the agreed price before comparing the buying mix.'); continue;
    }
    if (!spot.ratingVerified) {
      note('Verify', 'Match the audience to the published client ratings rules before using it to buy.'); continue;
    }
    if(spot.sourceType==='Radio rate card'&&!spot.approved){
      note('Verify','A dated rate card supplies the planning price. Confirm the rep’s rate and inventory for the selected flight.'); continue;
    }
    if(spot.priceAction==='Negotiate'&&!spot.approved){
      note('Negotiate',spot.pricingReview??'Confirm the agreed rate before comparing the buying mix.'); continue;
    }
    if (spot.medium === 'TV') {
      if (!spot.approved) { note('Verify', 'This is a quoted rate. Confirm the agreed rate before recommending the buy.'); continue; }
      if (tvPending) { note('Compare', 'Compare the final TV mix after the other selected rates and audience estimates are verified.'); continue; }
      if (tvKept.some(other=>stationKey(spot)===stationKey(other)&&overlaps(spot,other)&&spot.days.some(day=>other.days.includes(day)))) {
        note('Hold', 'A lower-CPM option for this station already covers part of this window.'); continue;
      }
      tvKept.push(spot);
      note('Consider', 'Keep in the CPM-ranked mix and confirm available inventory and weekly spot counts.'); continue;
    }
    if (options.radioPattern === 'unconfirmed') {
      note('Review', 'Compare stations in this daypart and confirm a market pattern first.'); continue;
    }
    if (spot.end > 1440 || spot.end - spot.start < options.minRadioMinutes || alignedHours(spot) < 1 || !weekdays.some(day => spot.days.includes(day))) {
      note('Review', 'Get buyer approval for short, overnight, split, or weekend-only windows.'); continue;
    }
    if (spot.rate === null) { note('Verify', 'Confirm the price per spot.'); continue; }
    const candidateDays = (pattern: number[]) => pattern.filter(day => spot.days.includes(day));
    const short = alignedHours(spot) < 3;
    const sameDaypart = kept.filter(other => overlaps(spot, other.spot));
    const sameStation = sameDaypart.filter(other => stationKey(spot) === stationKey(other.spot));
    // Keep weekday coverage explicit and prevent two overlapping schedules for the same station.
    const daysAvailable = (days: number[]) => candidateDays(days).filter(day => !sameStation.some(other => other.days.includes(day)));
    if (new Set(sameDaypart.map(other => stationKey(other.spot))).size >= (options.radioPattern === 'dominant' ? 1 : 3) &&
      !sameStation.length) { note('Hold', 'The selected mix already covers this daypart.'); continue; }
    const uncovered = gaps.filter(day => !sameDaypart.some(other => other.days.includes(day)));
    const presenceOnly = options.radioStrategy==='presence';
    const stronger = options.radioStrategy==='stronger' && options.radioPattern==='fragmented' && !sameDaypart.length;
    const pattern = options.sarahScheduling&&!presenceOnly ?
      (stronger?[0,1,3,4]:short&&alignedHours(spot)===1?stack:uncovered.length&&sameDaypart.length&&daysAvailable(uncovered).length?uncovered:stack)
      : options.radioPattern === 'dominant' || short || presenceOnly ? weekdays
      : stronger ? [0,1,3,4] : uncovered.length && sameDaypart.length && daysAvailable(uncovered).length ? uncovered : stack;
    const days = daysAvailable(pattern);
    const perDay = options.sarahScheduling&&!presenceOnly?Math.min(alignedHours(spot),options.radioPattern==='dominant'&&alignedHours(spot)>=3&&!stronger?3:2):
      presenceOnly ? 1 : options.radioPattern === 'dominant' ? radioDailyCap(alignedHours(spot))
      : short ? 1 : stronger && alignedHours(spot)>=5 ? 3 : 2;
    const weekly = days.length * perDay;
    if (spot.quotedSpotsPerWeek !== null && weekly > spot.quotedSpotsPerWeek) {
      note('Verify', 'This pattern requires more weekly spots than the indexed quote lists.'); continue;
    }
    if (!weekly || weekly < (options.minRadioSpots ?? 0)) {
      note('Hold', 'No non-overlapping schedule meets the published weekly minimum.'); continue;
    }
    const total = daysInFlight(flight, days) * perDay;
    if (!total) { note('Hold', 'The flight has no available dates on these weekdays.'); continue; }
    const cost = total * spot.rate;
    if (options.radioBudget !== null && committed + cost > options.radioBudget) {
      const presence = daysAvailable(weekdays);
      const presenceTotal = daysInFlight(flight, presence);
      if (presenceTotal && presence.length <= (spot.quotedSpotsPerWeek ?? Infinity) && presence.length >= (options.minRadioSpots ?? 0) && committed + presenceTotal * spot.rate <= options.radioBudget) {
        committed += presenceTotal * spot.rate;
        kept.push({ spot, days: presence });
        recommendations.push({ spotId: spot.id, action:'Consider', reason:'One spot each available weekday fits the radio allocation.',
          days: presence, perDay: 1, total: presenceTotal, cost: presenceTotal * spot.rate, impressions: Math.round(presenceTotal * spot.audience) });
      } else note('Hold', 'The suggested schedule exceeds the remaining radio allocation.');
      continue;
    }
    committed += cost;
    kept.push({ spot, days });
    const separation=options.sarahScheduling?' Confirm one-hour separation when the station assigns exact air times.':'';
    recommendations.push({ spotId: spot.id, action: 'Consider', reason: (options.radioPattern === 'dominant'
      ? 'Concentrates weekday frequency in the selected daypart.' : 'Spreads frequency and fills open weekdays across the selected stations.')+separation,
      days, perDay, total, cost, impressions: Math.round(total * spot.audience) });
  }
  return { recommendations, radioCost: committed, radioBudget: options.radioBudget };
}

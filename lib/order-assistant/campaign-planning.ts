import { broadcastCallsign } from '../orders/broadcast-radio-evidence';
import { validOrderDate } from '../orders/dates';
import { weeklyAssignmentCounts, type SpotAssignments } from '../orders/spot-assignments';
import { isNewsOrSports,negotiationRule,radioProgramRule,tvProgramRule } from '../orders/broadcast-shortlist';

export type Medium = 'TV' | 'Radio';
export type MediaFilter = Medium | 'Both';
export type Flight = { start: string; end: string };
export type RadioPattern = 'unconfirmed' | 'dominant' | 'fragmented';
export type RadioStrategy = 'standard' | 'presence' | 'stronger';
export type RadioDaypartPlan = { pattern: RadioPattern; strategy: RadioStrategy };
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
  tvCoverage?: TvCoverage;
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
  'For TV, compare verified target audiences for comparable programs. Protect repeat exposure on strong programs before buying lower-CPM placements. Review active weeks and spots by week for each program separately. Test adding weeks before adding a station or stacking spots. Use CPM to compare otherwise comparable schedules.',
  'Show any proposed TV trade at agreed rates within the budget, including the change in weeks, spots, impressions and CPM. Respect inventory, pricing periods and one-hour separation. Distinguish scheduled spots from measured viewer frequency. Explain any documented exception.',
  radioProgramRule,
  negotiationRule,
  'Wait for agreed rates, then recalculate CPMs and compare the buying mix.',
  'Keep prior purchases in review even when outside the new shortlist. For radio, review the 6 a.m.–7 p.m. hourly ranker, prioritize Classic Rock, News/Talk and Sports, and exclude documented NPR, Spanish-language and Top 40/CHR formats.',
  'Compare CPM against the same prior buy first, then comparable station and market benchmarks. A benchmark is not a paid rate. Compare the weighted CPM for a changed run-day rotation and review political-window exceptions with Sarah.',
  'Krista’s radio placement rules. Use comparable hourly ratings and CPM for the specific daypart. Concentrate delivery when one or two stations clearly lead the ratings and offer a good CPM. Buy at most one spot per hour, with at least 60 minutes between spots on the same station.',
  'For a dominant daypart, run two spots per weekday in a three-hour window or three in five hours. Three in five hours builds frequency while controlling spend.',
  'For a fragmented daypart, spread the buy across two or three comparable, efficient stations. Stack two spots a day on selected days, usually Monday, Wednesday and Friday. In five hours, use two or three per selected day. Use Monday, Tuesday, Thursday and Friday for the stronger fragmented option with better ratings and a good CPM.',
  'For a tight budget, use one spot each weekday to maintain presence. If the other placements run Monday, Wednesday and Friday, use two on Tuesday and Thursday for gap coverage, including a higher-CPM station when four spots make sense. Review short, split, or overnight windows separately.',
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
const stationKey = (spot: Spot) => broadcastCallsign(spot.station) || spot.station.trim().toLowerCase();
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

type TvCoverage = { activeWeeks: number; eligibleWeeks: number; openWeeks: string[] };

// Count programming weeks, including partial flight weeks only when the show airs.
// An open week is a scheduling possibility, never a claim of available inventory.
export function tvCoverage(flight: Flight, days: number[], lines: {
  quantity: number | null; spotAssignments?: SpotAssignments;
}[]): TvCoverage | undefined {
  if (!days.length || !validOrderDate(flight.start) || !validOrderDate(flight.end) || flight.start > flight.end) return;
  const booked = new Set<string>();
  for (const line of lines) {
    if (!line.spotAssignments || line.spotAssignments.pending) return;
    const weekly = weeklyAssignmentCounts(line.spotAssignments);
    if (Object.values(weekly).reduce((a,b)=>a+b,0) !== line.quantity) return;
    for (const [week,count] of Object.entries(weekly)) if (count > 0) booked.add(week);
  }
  const eligible = new Set<string>();
  const dayMs = 86400000;
  for (let t=Date.parse(flight.start), end=Date.parse(flight.end); t<=end; t+=dayMs) {
    const day=(new Date(t).getUTCDay()+6)%7;
    if (days.includes(day)) eligible.add(new Date(t-day*dayMs).toISOString().slice(0,10));
  }
  if (!eligible.size) return;
  const openWeeks = [...eligible].filter(week=>!booked.has(week));
  return {activeWeeks:eligible.size-openWeeks.length,eligibleWeeks:eligible.size,openWeeks};
}

export function planMix(spots: Spot[], flight: Flight | null, options: {
  enabled: boolean;
  radioPattern: RadioPattern;
  radioStrategy: RadioStrategy;
  radioDayparts?: Readonly<Record<string,RadioDaypartPlan>>;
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
  // Keep verification first. At equal audience, build on a returning program
  // with weeks left to fill before comparing cost per thousand.
  const extendable = (s: Spot) => !!s.tvCoverage?.activeWeeks && s.tvCoverage.openWeeks.length > 0;
  const tv = spots.filter(spot => spot.medium === 'TV').sort((a,b) =>
    Number(pendingTv(b))-Number(pendingTv(a)) || b.audience-a.audience ||
    Number(extendable(b))-Number(extendable(a)) || (a.cpm ?? Infinity)-(b.cpm ?? Infinity) || byAudience(a,b));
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
        note('Hold', 'Review the overlapping program on this station before adding spots. Protect repeat coverage and one-hour separation.'); continue;
      }
      tvKept.push(spot);
      const coverage=spot.tvCoverage;
      const gaps=coverage?.openWeeks.length;
      const prefix=coverage ? `Scheduled in ${coverage.activeWeeks} of ${coverage.eligibleWeeks} eligible weeks. ` : '';
      const stronger=tvKept.find(other=>other.audience>spot.audience && extendable(other));
      if (stronger) {
        note('Compare', prefix+`First price additional weeks on ${stronger.station} ${stronger.program}, which has a larger audience per spot. Compare the schedules at the same budget.`);
      } else {
        note('Consider', prefix+(extendable(spot)
          ? `Check inventory and agreed rates for the ${gaps} uncovered weeks before adding a weaker program.`
          : 'Check repeat coverage, available inventory and weekly spacing before comparing CPM.'));
      }
      continue;
    }
    const {pattern:radioPattern,strategy:radioStrategy}=options.radioDayparts?.[spot.id]??
      {pattern:options.radioPattern,strategy:options.radioStrategy};
    const presenceOnly=radioStrategy==='presence';
    if (radioPattern==='unconfirmed'&&!presenceOnly) {
      note('Review', 'Use the comparable hourly ratings and CPM to determine whether this daypart has a clear leader or several close stations.'); continue;
    }
    const windows=spot.slot.match(/\d{1,2}(?::\d{2})?\s*[ap]?\s*[-–—]\s*\d{1,2}(?::\d{2})?\s*[ap]\b/gi);
    if ((windows?.length??0)>1 || spot.end > 1440 || spot.end - spot.start < options.minRadioMinutes || alignedHours(spot) < 1 || !weekdays.some(day => spot.days.includes(day))) {
      note('Review', 'Get buyer approval for short, overnight, split, or weekend-only windows.'); continue;
    }
    if (spot.rate === null) { note('Verify', 'Confirm the price per spot.'); continue; }
    const candidateDays = (pattern: number[]) => pattern.filter(day => spot.days.includes(day));
    const short = alignedHours(spot) < 3;
    const sameDaypart = kept.filter(other => overlaps(spot, other.spot));
    const sameStation = sameDaypart.filter(other => stationKey(spot) === stationKey(other.spot));
    // Keep weekday coverage explicit and prevent two overlapping schedules for the same station.
    const daysAvailable = (days: number[]) => candidateDays(days).filter(day => !sameStation.some(other => other.days.includes(day)));
    if (new Set(sameDaypart.map(other => stationKey(other.spot))).size >= (radioPattern==='dominant' ? 2 : 3) &&
      !sameStation.length) { note('Hold', 'The selected mix already covers this daypart.'); continue; }
    const stronger = radioStrategy==='stronger'&&radioPattern==='fragmented'&&!sameDaypart.length;
    const uncovered = gaps.filter(day => !sameDaypart.some(other => other.days.includes(day)));
    const gapCoverage=radioPattern==='fragmented'&&!presenceOnly&&!stronger&&!short&&sameDaypart.length>0&&
      uncovered.length===gaps.length&&gaps.every(day=>daysAvailable(gaps).includes(day))&&
      sameDaypart.some(other=>stack.every(day=>other.days.includes(day)));
    const pattern = presenceOnly||radioPattern==='dominant'||short ? weekdays
      : stronger ? [0,1,3,4] : gapCoverage ? gaps : stack;
    const days = daysAvailable(pattern);
    const dailyCap=radioDailyCap(alignedHours(spot));
    const perDay = presenceOnly ? 1 : radioPattern==='dominant' ? dailyCap :
      Math.min(dailyCap,stronger&&!gapCoverage?3:2);
    const weekly = days.length * perDay;
    if (spot.quotedSpotsPerWeek !== null && weekly > spot.quotedSpotsPerWeek) {
      note('Verify', 'This pattern requires more weekly spots than the indexed quote lists.'); continue;
    }
    if (!weekly || (!presenceOnly&&!gapCoverage&&weekly < (options.minRadioSpots ?? 0))) {
      note('Hold', 'No non-overlapping schedule meets the published weekly minimum.'); continue;
    }
    const total = daysInFlight(flight, days) * perDay;
    if (!total) { note('Hold', 'The flight has no available dates on these weekdays.'); continue; }
    const cost = total * spot.rate;
    if (options.radioBudget !== null && committed + cost > options.radioBudget) {
      const presence = daysAvailable(weekdays);
      const presenceTotal = daysInFlight(flight, presence);
      if (presenceTotal && presence.length <= (spot.quotedSpotsPerWeek ?? Infinity) && committed + presenceTotal * spot.rate <= options.radioBudget) {
        committed += presenceTotal * spot.rate;
        kept.push({ spot, days: presence });
        recommendations.push({ spotId: spot.id, action:'Consider', reason:'One spot each available weekday fits the radio allocation and maintains station presence.',
          days: presence, perDay: 1, total: presenceTotal, cost: presenceTotal * spot.rate, impressions: Math.round(presenceTotal * spot.audience) });
      } else note('Hold', 'The suggested schedule exceeds the remaining radio allocation.');
      continue;
    }
    committed += cost;
    kept.push({ spot, days });
    const reason = presenceOnly ? 'One spot each available weekday maintains station presence.'
      : radioPattern==='dominant' ? 'Concentrates weekday frequency on a ratings leader with a good CPM.'
      : gapCoverage ? 'Fills Tuesday and Thursday coverage gaps with two spots a day.'
      : stronger ? 'Gives the stronger fragmented option more days based on its ratings and CPM.'
      : 'Stacks spots on selected days and spreads the buy across comparable stations.';
    recommendations.push({ spotId: spot.id, action: 'Consider',
      reason: reason+' Require at least 60 minutes between spots on the same station when airtimes are assigned.',
      days, perDay, total, cost, impressions: Math.round(total * spot.audience) });
  }
  return { recommendations, radioCost: committed, radioBudget: options.radioBudget };
}

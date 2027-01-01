import { broadcastCallsign } from '../orders/broadcast-radio-evidence';
import { validOrderDate } from '../orders/dates';
import { isLiveEvent } from '../orders/live-event';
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
  savedSpots?: number;
  oneOffStation?: boolean;
  savedSevenMWF?: boolean;
  buyerNotes?: string[];
  priceConflict?: boolean;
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
  'Prefer at most two radio spots per station per day. Extend strong programs to additional weeks or compare stronger TV before adding daily frequency. Preserve explicit buyer-approved exceptions such as seven per week at 2–3/day M/W/F.',
  'Use 1/day M/Tu/Th/F for four weekly spots, 1/day M/Tu/W/Th/F for five, 2/day M/W/F for six, 2/day M/Tu/Th/F for eight or 2/day M/Tu/W/Th/F for ten. Respect the actual available days and hours.',
  'Use documented client results and group package obligations before shifting money. Historic group spend alone does not establish a minimum. Schedule live games by event and week. Review short, split and overnight windows separately.',
  'Compare even a repeat price against current comparable offers. Require a reason for a one-off station purchase or higher CPM. Never promise unsold inventory.',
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
const fourDays = [0, 1, 3, 4];
const rotations = [
  {days:weekdays,perDay:2},
  {days:fourDays,perDay:2},
  {days:[0,2,4],perDay:2},
  {days:weekdays,perDay:1},
  {days:fourDays,perDay:1},
];
const byAudience = (a: Spot, b: Spot) => b.audience - a.audience || a.station.localeCompare(b.station) || a.id.localeCompare(b.id);
const clock = 60;
const stationKey = (spot: Spot) => broadcastCallsign(spot.station) || spot.station.trim().toLowerCase();
const alignedHours = (spot: Spot) => Math.floor((spot.end - spot.start) / clock);
export const radioDailyCap = (hours: number) => hours >= 3 ? 2 : hours >= 1 ? 1 : 0;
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

// Price one airing per open week without promising inventory or changing either buy.
export function compareTvWeeks(from:Spot,to:Spot){
  if(!from.savedSpots||!from.rate||!to.rate||!from.approved||!to.approved||
    !to.tvCoverage?.openWeeks.length||!to.tvCoverage.activeWeeks||!from.tvCoverage||
    from.medium!=='TV'||to.medium!=='TV'||from.format!==to.format||
    !from.ratingVerified||!to.ratingVerified||to.audience<=from.audience||
    !from.audience||!to.audience||isLiveEvent(from.program)||isLiveEvent(to.program))return;
  const limit=Math.min(to.tvCoverage.openWeeks.length,Math.floor(from.savedSpots*from.rate/to.rate));
  for(let added=limit;added>0;added--){
    const cost=added*to.rate,removed=cost/from.rate;
    if(!Number.isSafeInteger(removed))continue;
    return {fromId:from.id,toId:to.id,cost,removed,added,
      activeWeeksBefore:to.tvCoverage.activeWeeks,activeWeeksAfter:to.tvCoverage.activeWeeks+added,
      eligibleWeeks:to.tvCoverage.openWeeks,
      impressionsDelta:Math.round(added*to.audience-removed*from.audience),
      originalCpm:Math.round(from.rate*1000/from.audience),replacementCpm:Math.round(to.rate*1000/to.audience)};
  }
}
const dollars=(cents:number)=>'$'+(cents/100).toFixed(2);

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
  weedMan?: boolean;
}) {
  const weedMan=options.weedMan!==false;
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
  const tvPending = tv.some(s=>!isLiveEvent(s.program)&&pendingTv(s));
  const tvKept: Spot[] = [];
  const tvTrades: NonNullable<ReturnType<typeof compareTvWeeks>>[]=[];
  const qualified=(s:Spot)=>s.approved&&s.ratingVerified&&s.status==='Eligible'&&!!s.rate&&
    !needsNegotiation(s)&&!s.priceConflict&&coversFlight(flight,s.quoteStart,s.quoteEnd)&&!isLiveEvent(s.program);
  const favoredRadio=(spot:Spot)=>isNewsOrSports(spot)||/\bclassic rock\b/i.test(spot.genre??'');
  const candidateRadio = [...spots].sort((a,b) => (options.sarahScheduling?Number(favoredRadio(b))-Number(favoredRadio(a)):0)||
    (weedMan?b.audience-a.audience || Number(b.onOrder)-Number(a.onOrder):0) ||
    (a.cpm ?? Infinity) - (b.cpm ?? Infinity) || byAudience(a,b))
    .filter(spot => spot.medium === 'Radio');
  const kept: { spot: Spot; days: number[]; perDay:number }[] = [];
  let committed = 0;
  // A published policy is required before generating spot counts. Options from
  // this planner describe a proposed mix, so existing saved lines are never counted twice.
  for (const spot of [...tv, ...candidateRadio]) {
    const context=spot.buyerNotes?.length?' Buyer context: '+spot.buyerNotes.join(' '):'';
    const note = (action: string, reason: string) => recommendations.push({ spotId: spot.id, action, reason:reason+context });
    if (!options.enabled) { note('Review', 'No broadcast planning rules are published for this client.'); continue; }
    if(spot.priceConflict){note('Review','Approved prices disagree. Resolve the exact rate in Negotiations before planning.');continue;}
    if(isLiveEvent(spot.program)){
      note('Review','Plan by confirmed game and active week. Confirm event inventory, negotiated pricing and package conditions before allocating spots.');continue;
    }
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
      if (!spot.approved||!spot.rate) { note('Verify', 'This is a quoted rate. Confirm the agreed rate before recommending the buy.'); continue; }
      if (tvPending) { note('Compare', 'Compare the final TV mix after the other selected rates and audience estimates are verified.'); continue; }
      if (tvKept.some(other=>stationKey(spot)===stationKey(other)&&overlaps(spot,other)&&spot.days.some(day=>other.days.includes(day)))) {
        note('Hold', 'Review the overlapping program on this station before adding spots. Protect repeat coverage and one-hour separation.'); continue;
      }
      tvKept.push(spot);
      const coverage=spot.tvCoverage;
      const gaps=coverage?.openWeeks.length;
      const prefix=coverage ? `Scheduled in ${coverage.activeWeeks} of ${coverage.eligibleWeeks} eligible weeks. ` : '';
      const alternatives=tvKept.filter(other=>other.audience>spot.audience && extendable(other)&&other.format===spot.format&&qualified(other));
      const stronger=alternatives.find(other=>compareTvWeeks(spot,other))??alternatives[0];
      const cheaper=spots.filter(other=>spot.cpm!=null&&other.cpm!=null&&other.cpm<spot.cpm&&
        other.medium==='TV'&&other.format===spot.format&&other.book===spot.book&&overlaps(spot,other)&&
        spot.days.some(day=>other.days.includes(day))&&qualified(other)).sort(byAudience)[0];
      const challenge=cheaper?'Compare '+dollars(spot.cpm!)+' CPM with '+cheaper.station+' '+cheaper.program+' at '+dollars(cheaper.cpm!)+' CPM, even when the historical price matched. ':'';
      const token=spot.oneOffStation?'Explain the value of a single spot on this station before retaining it. ':'';
      const review=prefix+token+challenge;
      if (stronger) {
        const trade=compareTvWeeks(spot,stronger);
        if(trade)tvTrades.push(trade);
        const tradeText=trade?'Compare moving '+trade.removed+' spots ('+dollars(trade.cost)+') into '+trade.added+' additional weeks. Active weeks rise from '+trade.activeWeeksBefore+' to '+trade.activeWeeksAfter+', impressions change by '+trade.impressionsDelta+' and CPM moves from '+dollars(trade.originalCpm)+' to '+dollars(trade.replacementCpm)+'. Check inventory, package terms and spacing first.':'Compare the schedules at the same budget.';
        note('Compare', review+'First price additional weeks on '+stronger.station+' '+stronger.program+', which has a larger audience per spot. '+tradeText);
      } else {
        note(token?'Compare':'Consider', review+(extendable(spot)
          ? 'Check inventory and agreed rates for the '+gaps+' uncovered weeks before adding a weaker program.'
          : 'Check repeat coverage, available inventory and weekly spacing before comparing CPM.'));
      }
      continue;
    }
    if(weedMan&&spot.savedSevenMWF){
      if(spot.savedSpots&&spot.rate)committed+=spot.savedSpots*spot.rate;
      note('Keep','Preserve the saved seven weekly spots at 2–3/day M/W/F. Check same-station spacing before adding another placement.');continue;
    }
    if(weedMan&&options.sarahScheduling&&!spot.approved){note('Verify','Confirm the negotiated radio price before planning counts.');continue;}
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
    const sameDaypart = kept.filter(other => overlaps(spot, other.spot));
    const sameStation = kept.filter(other => stationKey(spot) === stationKey(other.spot));
    if (new Set(sameDaypart.map(other => stationKey(other.spot))).size >= (radioPattern==='dominant' ? 2 : 3) &&
      !sameDaypart.some(other=>stationKey(spot)===stationKey(other.spot))) { note('Hold', 'The selected mix already covers this daypart.'); continue; }
    const stronger = radioStrategy==='stronger'&&radioPattern==='fragmented'&&!sameDaypart.length;
    const cap=radioDailyCap(alignedHours(spot));
    const target=presenceOnly||cap===1?5:radioPattern==='dominant'?10:stronger?8:sameDaypart.length?4:6;
    const available=(day:number)=>spot.days.includes(day)&&
      !sameStation.some(other=>other.days.includes(day)&&overlaps(spot,other.spot));
    // Other clients keep their published daypart policy and complementary weekday patterns.
    const weekdayGap=!stronger&&sameDaypart.some(o=>[0,2,4].every(day=>o.days.includes(day)))&&
      [1,3].every(day=>available(day)&&!sameDaypart.some(o=>o.days.includes(day)));
    const originalDays=(presenceOnly||radioPattern==='dominant'||cap===1?weekdays:
      stronger?fourDays:weekdayGap?[1,3]:[0,2,4]).filter(available);
    const originalCount=presenceOnly?1:alignedHours(spot)>=5&&(radioPattern==='dominant'||stronger)?3:cap;
    const choices=weedMan?rotations.filter(({days,perDay})=>
      days.length*perDay<=target && perDay<=cap && days.every(day=>available(day)&&
        sameStation.reduce((n,other)=>n+(other.days.includes(day)?other.perDay:0),perDay)<=2)):
      [{days:originalDays,perDay:originalCount},{days:weekdays.filter(available),perDay:1}].filter(row=>row.days.length);
    if(!choices.length){note('Hold','The available days or same-station spots do not fit the standard rotations. Review the schedule before adding frequency.');continue;}
    const permitted=choices.filter(({days,perDay})=>days.length*perDay<=(spot.quotedSpotsPerWeek??Infinity));
    if(!permitted.length){note('Verify','This pattern requires more weekly spots than the indexed quote lists.');continue;}
    const rate=spot.rate;
    const candidate=permitted.map(({days,perDay})=>{
      const total=daysInFlight(flight,days)*perDay;
      return {days,perDay,total,cost:total*rate};
    }).find(({days,perDay,total,cost})=>{
      const overBudget=options.radioBudget!==null&&committed+daysInFlight(flight,choices[0].days)*choices[0].perDay*rate>options.radioBudget;
      const exception=weedMan?perDay===1&&(presenceOnly||target===4||overBudget):presenceOnly||weekdayGap||overBudget;
      return total>0&&(days.length*perDay>=(options.minRadioSpots??0)||exception)&&
        (options.radioBudget===null||committed+cost<=options.radioBudget);
    });
    if(!candidate){note('Hold','No rotation meets the budget and scheduling limits. Compare additional weeks on existing stations or stronger TV.');continue;}
    const {days,perDay,total,cost}=candidate;
    if(weedMan&&total===1&&!spot.onOrder){note('Review','Justify opening a station for a single airing or redirect the money to existing coverage.');continue;}
    committed += cost;
    kept.push({ spot, days,perDay });
    const released=spot.savedSpots&&spot.savedSpots>total?(spot.savedSpots-total)*rate:0;
    const extension=tvKept.find(s=>qualified(s)&&extendable(s)&&s.rate!<=released);
    const freed=released?' Compared with this saved line, '+dollars(released)+' remains. '+
      (extension?'Check '+extension.station+' '+extension.program+' for up to '+Math.min(extension.tvCoverage!.openWeeks.length,Math.floor(released/extension.rate!))+
        ' more weeks at '+dollars(extension.rate!)+' each. Confirm inventory and package terms.':'Compare extending strong programs before increasing daily frequency.'):'';
    recommendations.push({ spotId: spot.id, action:'Consider',
      reason:'Maintain the rotation across the flight. Require 60 minutes between spots on the same station.'+freed+context,
      days, perDay, total, cost, impressions:Math.round(total*spot.audience) });
  }
  return { recommendations, tvTrades, radioCost: committed, radioBudget: options.radioBudget };
}

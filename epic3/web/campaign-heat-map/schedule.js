// Only interchangeable windows can supply a different rate for the same date.
function windowKey(offer) {
  return JSON.stringify([offer.medium, offer.station, offer.medium === 'TV' ? offer.program : '',
    offer.start, offer.end, offer.rotation]);
}

export function groupScheduleTiers(offers) {
  const groups = new Map();
  for (const offer of offers) {
    if (!offer.quoteStart || !offer.quoteEnd || offer.rate == null || offer.status === 'Excluded') continue;
    const key = windowKey(offer);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(offer);
  }
  return groups;
}

export function scheduleTier(offer, date, weekday, groups, saved) {
  if (saved) return offer;
  if ((offer.tieredQuote === false || offer.quoteStart <= date && date <= offer.quoteEnd) && offer.days.includes(weekday)) return offer;
  const matches = (groups.get(windowKey(offer)) ?? []).filter(tier =>
    tier.quoteStart <= date && date <= tier.quoteEnd && tier.days.includes(weekday));
  const first = matches[0];
  return first && matches.every(tier => tier.rate === first.rate && tier.audience === first.audience) ? first : null;
}

export function scheduleDays(offer) {
  return offer.scheduleWindow?.days ?? offer.days;
}

export function priceSchedule(offer, assignments, weeks, groups, saved) {
  const byTier = new Map();
  function add(tier, count, week, dates) {
    if (!count) return;
    const key = tier?.id ?? null;
    if (!byTier.has(key)) {
      byTier.set(key, { tier, count: 0, weekly: weeks.map(() => 0), dates: [], days: new Set() });
    }
    const group = byTier.get(key);
    group.count += count;
    if (week != null) group.weekly[week] += count;
    for (const { date, day } of dates) {
      group.dates.push(date);
      group.days.add(day);
    }
  }

  const runDays = scheduleDays(offer);
  weeks.forEach((days, week) => {
    const available = days.flatMap((date, day) => date && runDays.includes(day)
      ? [{ date, day, tier: scheduleTier(offer, date, day, groups, saved) }] : []);
    for (const slot of available) add(slot.tier, assignments[slot.date], week, [slot]);
    const first = available[0]?.tier;
    const floatingTier = first && available.every(({ tier }) => tier && tier.rate === first.rate && tier.audience === first.audience)
      ? first : null;
    add(floatingTier, assignments['week:' + week], week, available);
  });
  add(saved ? offer : null, assignments.unplaced, null, []);

  const lines = [...byTier.values()];
  return {
    lines,
    amount: lines.reduce((total, line) => total + (line.tier?.rate ?? 0) * line.count, 0),
    unpriced: lines.reduce((total, line) => total + (line.tier?.rate == null ? line.count : 0), 0),
    impressions: lines.reduce((total, line) => total + Math.round((line.tier?.audience ?? offer.audience ?? 0) * line.count), 0),
  };
}

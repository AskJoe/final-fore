export function validOrderDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function quotedOrderFlight(value: string, year: number) {
  const iso = value.trim().match(/^(\d{4}-\d\d-\d\d)\s+[-–]\s+(\d{4}-\d\d-\d\d)$/);
  const us = iso ? null : value.match(/\b(\d{1,2}\/\d{1,2}\/(?:\d{4}|\d{2}))\s*[-–]\s*(\d{1,2}\/\d{1,2}\/(?:\d{4}|\d{2}))\b(?:,\s*(\d+)\s+ACTIVE weeks?)?/i);
  if (!iso && !us) return null;
  const asDate = (date: string) => {
    const [month, day, submittedYear] = date.split('/');
    const expectedYear = String(year);
    const fullYear = submittedYear === expectedYear.slice(-2) ? expectedYear : submittedYear;
    return `${fullYear}-${month.padStart(2,'0')}-${day.padStart(2,'0')}`;
  };
  const [start,end] = iso ? iso.slice(1) : [asDate(us![1]),asDate(us![2])];
  if (!validOrderDate(start) || !validOrderDate(end) || start > end ||
    !start.startsWith(year+'-') || !end.startsWith(year+'-')) return null;
  const weeks = us?.[3] ? Number(us[3]) : null;
  return { start, end, weeks: Number.isSafeInteger(weeks) ? weeks : null };
}

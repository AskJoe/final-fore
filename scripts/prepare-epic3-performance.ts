import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { z } from 'zod/v4';
import { MARKETS } from '../lib/domain/catalogs';
import type { DigitalPerformanceWeek } from '../lib/orders/digital-performance';
import { epic3DigitalProduct } from '../lib/orders/epic3-digital-product';

const rawSnapshot = z.object({
  workbookId: z.string().regex(/^[A-Za-z0-9_-]+$/),
  tabs: z.array(z.object({
    sheetId: z.number().int().nonnegative(),
    name: z.string().regex(/^EPIC3 20[0-9]{2}$/),
    values: z.array(z.array(z.union([z.string(), z.number(), z.null()]))).min(4),
  })).min(1),
});

type ImportWeek = DigitalPerformanceWeek & { client_id: string; market_id: string | null };
type Tab = z.infer<typeof rawSnapshot>['tabs'][number];
const metricHeaders = ['SUM of Impressions', 'SUM of Website Sessions', 'SUM of COMPLETED FORM FILL LEADS'];
const digitalChannels = new Set([
  'Amazon CTV', 'Amazon Display', 'CTV', 'Disney CTV', 'Disney OTT - NCAA', 'DISPLAY',
  'ESPN App', 'ESPN Display', 'ESPN Display - NCAA', 'HBO Max', 'PODCAST', 'Premium CTV',
  'Streaming Radio', 'VIDEO PREROLL', 'Weather Display',
]);
// The EPIC3 campaign and channel catalogs group these historical labels under the listed market IDs.
// Keep the original label in the results because a buying group's geography can change between years.
const marketAliases = new Map(Object.entries({
  Arkansas: 'epic3-arkansas-nwa',
  Fayetteville: 'epic3-arkansas-nwa',
  Elgin: 'epic3-chicagoland',
  'Fort Worth': 'epic3-dallas-fort-worth-weatherford',
  'Green Bay': 'epic3-green-bay-appleton',
  'Iowa City': 'epic3-iowa-city-cedar-rapids',
  Merrillville: 'epic3-merrillville-valparaiso',
  Milwaukee: 'epic3-milwaukee-racine-kenosha',
  'Salt Lake City': 'epic3-salt-lake-ogden',
  Springfield: 'epic3-springfield-ozarks',
}));
const namedMarkets = new Map(
  Object.entries(MARKETS).filter(([id]) => id.startsWith('epic3-')).map(([id, market]) => [String(market.name), id]),
);
const sourceDate = z.iso.date();

function columnName(index: number) {
  let column = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    column = String.fromCharCode(65 + (n - 1) % 26) + column;
  }
  return column;
}

function headerDate(value: string) {
  const [month, day, year] = value.split('/');
  return sourceDate.parse(`20${year}-${month}-${day}`);
}

function weekHeaders(tab: Tab) {
  if (tab.values[2][0] !== 'Market (formula)' || tab.values[2][1] !== 'Channel (formula)') {
    throw new Error(`Unexpected market and channel headers in ${tab.name}.`);
  }
  const headers = [];
  for (let column = 2; column < tab.values[1].length; column += 3) {
    const label = tab.values[1][column];
    if (label === 'Grand Total') break;
    const match = typeof label === 'string' && /^\d+ - (\d{2}\/\d{2}\/\d{2}) - (\d{2}\/\d{2}\/\d{2})$/.exec(label);
    if (!match || metricHeaders.some((header, i) => tab.values[2][column + i] !== header)) {
      throw new Error(`Invalid weekly header in ${tab.name} at ${columnName(column)}2.`);
    }
    const start = headerDate(match[1]);
    const end = headerDate(match[2]);
    if (Date.parse(end) - Date.parse(start) !== 6 * 86_400_000 || !start.startsWith(tab.name.slice(-4))) {
      throw new Error(`Invalid week in ${tab.name} at ${columnName(column)}2.`);
    }
    headers.push({ column, start, end });
  }
  if (!headers.length || tab.values[1][headers.length * 3 + 2] !== 'Grand Total') {
    throw new Error(`Missing weekly data or Grand Total header in ${tab.name}.`);
  }
  return headers;
}

function sessionsReview(week: string, market: string, channel: string) {
  if (week === '2026-03-23' && market === 'Merrillville' && channel === 'Disney CTV') {
    return 'The reported entry dominates the 2026 tab’s website-session total. Verify the tracking source.';
  }
  if (week === '2025-04-07' && channel === 'Disney CTV') {
    return 'Disney CTV accounts for most of the unusually high website sessions reported this week. Verify the attribution source.';
  }
  return null;
}

export function normalizeEpic3Performance(input: unknown) {
  const snapshot = rawSnapshot.parse(input);
  const details: ImportWeek[] = [];
  const excluded = { broadcast: 0, unclassified: new Set<string>(), unmappedMarkets: new Set<string>() };
  const seen = new Set<string>();
  for (const tab of snapshot.tabs) {
    const headers = weekHeaders(tab);
    const weeklyTotals = headers.map(() => [0, 0, 0]);
    const grand = tab.values.find(row => row[0] === 'Grand Total' && !row[1]);
    if (!grand) throw new Error(`Missing Grand Total row in ${tab.name}.`);
    let market = '';
    for (const [offset, row] of tab.values.slice(3).entries()) {
      if (typeof row[0] === 'string' && row[0]) market = row[0];
      const channel = row[1];
      if (typeof channel !== 'string' || !channel) continue;
      if (!market || market.endsWith(' Total')) throw new Error(`Missing detail market at ${tab.name} row ${offset + 4}.`);
      for (const [index, { column, start, end }] of headers.entries()) {
        const n = offset + 4;
        const sourceRange = `${columnName(column)}${n}:${columnName(column + 2)}${n}`;
        const key = JSON.stringify([tab.sheetId, market, channel, start]);
        const values = metricHeaders.map((_, i) => {
          const cell = row[column + i];
          if (cell === null || cell === undefined || cell === '') return null;
          if (typeof cell !== 'number' || !Number.isFinite(cell) || cell < 0) {
            throw new Error(`Expected an unformatted nonnegative number at ${tab.name} ${columnName(column + i)}${n}.`);
          }
          weeklyTotals[index][i] += cell;
          return cell;
        });
        if (values.every(value => value === null)) continue;
        if (seen.has(key)) throw new Error(`Duplicate source observation in ${tab.name} ${sourceRange}.`);
        seen.add(key);
        if (channel === 'Broadcast Radio') { excluded.broadcast += 1; continue; }
        const product = epic3DigitalProduct('epic3', channel);
        if (!digitalChannels.has(channel) && !product) { excluded.unclassified.add(channel); continue; }
        const marketId = namedMarkets.get(market) ?? marketAliases.get(market) ?? null;
        if (!marketId) excluded.unmappedMarkets.add(market);
        const [impressions, sessions, leads] = values;
        details.push({
          client_id: 'epic3', market_id: marketId, source_market: market, source_channel: channel,
          product_name: product?.name ?? null, vendor: product?.firm ?? null,
          week_start: start, week_end: end, impressions, website_sessions: sessions, completed_form_fill_leads: leads,
          sessions_review: sessions === null ? null : sessionsReview(start, market, channel),
          workbook_id: snapshot.workbookId, sheet_id: tab.sheetId, sheet_name: tab.name, source_range: sourceRange,
          sessions_cell: `${columnName(column + 1)}${n}`,
        });
      }
    }
    for (const [index, { column }] of headers.entries()) {
      if (weeklyTotals[index].some((total, i) => typeof grand[column + i] !== 'number' ||
        Math.abs(total - Number(grand[column + i])) > Math.max(0.0001, total * 1e-10))) {
        throw new Error(`Detail rows do not reconcile with ${tab.name} Grand Total at ${columnName(column)}.`);
      }
    }
  }
  if (!details.length) throw new Error('The supplied tabs contain no recognized digital observations.');
  return { details, excluded };
}

// Match the pivot's formula dimensions, preserving distinct source names even
// when two names ultimately map to the same order. Missing cells stay missing.
type ReportingSnapshot = {
  meta: { sheet: string; url: string; recordCount: number; snapshotAt: string; sourceSHA256: string };
  headers: string[];
  records: [number, string[], string[]][];
};
type RawWeek = { values: (number | null)[]; flagged: boolean };
export function reconcilePerformance(rows: ImportWeek[], raw: ReportingSnapshot) {
  const columns = [3, 19, 17];
  const expected = ['Impressions', 'Website Sessions', 'COMPLETED FORM FILL LEADS'];
  if (raw.meta.sheet !== 'Artsai WM' || raw.records.length !== raw.meta.recordCount ||
      columns.some((c, i) => raw.headers[c] !== expected[i]) ||
      raw.headers[14] !== 'Channel (formula)' || raw.headers[15] !== 'Market (formula)' ||
      raw.headers[16] !== 'Ownership Group (formula)' || raw.headers[1] !== 'Date' ||
      !rows.length || !raw.meta.url.includes('/d/' + rows[0].workbook_id + '/') ||
      rows.some(row => row.workbook_id !== rows[0].workbook_id)) {
    throw new Error('The reporting snapshot does not match the performance workbook or its column definitions.');
  }
  const byWeek = new Map<string, RawWeek>();
  const years = new Set(rows.map(row => row.week_start.slice(0, 4)));
  for (const [n, cells, flags] of raw.records) {
    if (cells[16] !== 'EPIC3' || !years.has(cells[0])) continue;
    const dates = cells[1].split(' - ');
    if (dates.length !== 3) throw new Error('Check the reporting dates at row ' + n);
    const key = JSON.stringify([cells[15], cells[14], headerDate(dates[1]), headerDate(dates[2])]);
    const group: RawWeek = byWeek.get(key) ?? { values: [null, null, null], flagged: false };
    columns.forEach((index, i) => {
      const v = cells[index]?.trim();
      if (!v) return;
      const number = Number(v.replaceAll(',', ''));
      if (!Number.isFinite(number)) throw new Error('Invalid reporting metric at row ' + n);
      group.values[i] = (group.values[i] ?? 0) + number;
    });
    group.flagged ||= flags.includes('forms_source');
    byWeek.set(key, group);
  }
  if (!byWeek.size) throw new Error('No matching reporting years were found.');
  return rows.map(row => {
    const rawWeek = byWeek.get(JSON.stringify([row.source_market, row.source_channel, row.week_start, row.week_end]));
    function review(value: number | null, i: number) {
      if (value === null) return null;
      if (!rawWeek) return 'No matching week was found in the raw reporting snapshot.';
      const total = rawWeek.values[i];
      if (total === null) return 'The raw reporting snapshot has no value for this metric.';
      if (Math.abs(total - value) > 0.000001) return 'The raw reporting snapshot shows ' + Number(total.toFixed(6)) + '.';
      if (i === 2 && rawWeek.flagged) return 'The raw reporting snapshot flags the lead source for review.';
      return null;
    }
    return { ...row, impressions_review: review(row.impressions, 0),
      leads_review: review(row.completed_form_fill_leads, 2),
      sessions_review: row.sessions_review ?? review(row.website_sessions, 1) };
  });
}

// Disney's Innovid conversion column is not a completed-form column. Only
// annotate an existing discrepancy. Neither the lead count nor its status changes.
export function annotateDisneyEvidence(rows: ImportWeek[], input: unknown) {
  const source = z.object({
    workbookId: z.string(), sheetId: z.number().int().nonnegative(), name: z.literal('Disney'),
    columns: z.tuple([z.literal('Date'), z.literal('Conversion (KPI 2  Innovid)'), z.literal('Market'), z.literal('Owner')]),
    entries: z.array(z.tuple([z.number().int().min(2), z.string(), z.number().nonnegative(), z.string(), z.literal('EPIC3')])),
  }).parse(input);
  if (rows.some(row => row.workbook_id !== source.workbookId)) throw new Error('Wrong Disney reporting workbook.');
  const groups = new Map<string, { count: number; cells: number[] }>();
  const seen = new Set<number>();
  for (const [n, label, conversions, market] of source.entries) {
    if (seen.has(n)) throw new Error('Duplicate Disney source row.');
    seen.add(n);
    const dates = label.split(' - ');
    const key = JSON.stringify([market, headerDate(dates[1]), headerDate(dates[2])]);
    const group = groups.get(key) ?? { count: 0, cells: [] as number[] };
    group.count += conversions;
    group.cells.push(n);
    groups.set(key, group);
  }
  let annotated = 0;
  for (const row of rows) {
    if (!row.leads_review || row.source_channel !== 'Disney CTV' || !row.completed_form_fill_leads) continue;
    const group = groups.get(JSON.stringify([row.source_market, row.week_start, row.week_end]));
    if (!group || Math.abs(group.count - row.completed_form_fill_leads) > 0.000001) continue;
    const runs: number[][] = [];
    for (const n of group.cells.toSorted((a,b) => a-b)) {
      const last = runs.at(-1);
      if (last && last[1] === n - 1) last[1] = n;
      else runs.push([n,n]);
    }
    const refs = runs.map(([a,b]) => a === b ? 'H' + a : 'H' + a + ':H' + b).join(', ');
    row.leads_review += ' Disney ' + refs + ' reports the same number of Innovid conversions for this market and week. Completed forms remain unconfirmed.';
    annotated++;
  }
  return annotated;
}

function importSql(rows: ImportWeek[], raw: ReportingSnapshot) {
  if (!/^[a-f0-9]{64}$/.test(raw.meta.sourceSHA256)) throw new Error('Missing reporting source checksum.');
  const data = JSON.stringify(rows).replaceAll("'", "''");
  return `begin;
set local standard_conforming_strings = on;
do $verify$
begin
  if (select payload#>>'{snapshot,meta,sourceSHA256}' from public.ff_records where kind = 'report_manifest')
      is distinct from '${raw.meta.sourceSHA256}' then
    raise exception 'Reporting snapshot has changed. Reconcile the source again.';
  end if;
end $verify$;
insert into public.ff_digital_performance_weeks as stored
select * from jsonb_populate_recordset(null::public.ff_digital_performance_weeks, '${data}'::jsonb)
where true
on conflict (workbook_id, sheet_id, source_market, source_channel, week_start) do update set
  client_id = excluded.client_id,
  market_id = excluded.market_id,
  product_name = excluded.product_name,
  vendor = excluded.vendor,
  week_end = excluded.week_end,
  impressions = excluded.impressions,
  website_sessions = excluded.website_sessions,
  completed_form_fill_leads = excluded.completed_form_fill_leads,
  sessions_review = excluded.sessions_review,
  impressions_review = excluded.impressions_review,
  leads_review = excluded.leads_review,
  sheet_name = excluded.sheet_name,
  source_range = excluded.source_range,
  sessions_cell = excluded.sessions_cell
where stored is distinct from excluded;
commit;
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [source, destination, disney] = process.argv.slice(2);
  if (!source) throw new Error('Supply a local JSON snapshot and an optional new path for the import SQL.');
  const snapshot = rawSnapshot.parse(JSON.parse(readFileSync(source, 'utf8')));
  const { details, excluded } = normalizeEpic3Performance(snapshot);
  const raw: ReportingSnapshot = JSON.parse(readFileSync('epic3/reporting/web/reporting-data.json', 'utf8'));
  const reviewed = reconcilePerformance(details, raw);
  const conversionMatches = disney ? annotateDisneyEvidence(reviewed, JSON.parse(readFileSync(disney, 'utf8'))) : 0;
  console.log(JSON.stringify({
    observations: details.length,
    byTab: Object.fromEntries([...new Set(details.map(row => row.sheet_name))].map(name =>
      [name, details.filter(row => row.sheet_name === name).length])),
    reportingSnapshot: raw.meta.snapshotAt,
    disneyConversionMatchesUnderReview: conversionMatches,
    flaggedSessionEntries: reviewed.filter(row => row.sessions_review).length,
    flaggedLeadEntries: reviewed.filter(row => row.leads_review).length,
    flaggedImpressionEntries: reviewed.filter(row => row.impressions_review).length,
    mappedMarkets: new Set(details.map(row => row.market_id).filter(Boolean)).size,
    broadcastRowsExcluded: excluded.broadcast,
    unclassifiedChannels: [...excluded.unclassified],
    unmappedMarkets: [...excluded.unmappedMarkets],
    mappedObservations: details.filter(row => row.market_id).length,
  }, null, 2));
  if (destination) {
    if (excluded.unclassified.size) throw new Error('Review unclassified channels before preparing import SQL.');
    if ([...excluded.unmappedMarkets].some(label => label !== 'Other')) throw new Error('Unmapped market. Review before import.');
    if (new Set(snapshot.tabs.map(t => t.name)).size !== snapshot.tabs.length ||
        new Set(snapshot.tabs.map(t => t.sheetId)).size !== snapshot.tabs.length) throw new Error('Duplicate reporting tabs.');
    writeFileSync(destination, importSql(reviewed, raw), { mode: 0o600, flag: 'wx' });
    console.log('Wrote local import SQL to ' + destination);
  }
}

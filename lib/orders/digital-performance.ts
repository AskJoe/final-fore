import { StorageError } from '../store';
import type { OrderRuntime } from './runtime';
import { epic3DigitalProduct } from './epic3-digital-product';

export type DigitalPerformanceWeek = {
  source_market: string;
  source_channel: string;
  product_name?: string | null;
  vendor?: string | null;
  week_start: string;
  week_end: string;
  impressions: number | null;
  website_sessions: number | null;
  completed_form_fill_leads: number | null;
  sessions_review: string | null;
  leads_review?: string | null;
  impressions_review?: string | null;
  workbook_id: string;
  sheet_id: number;
  sheet_name: string;
  source_range: string;
  sessions_cell: string;
};

export type PerformancePeriod = { from?: string; through?: string };
type Metric = { total: number | null; weeks: number };
type PerformanceSource = { sheet: string; range: string; url: string };

function sheetSource(week: DigitalPerformanceWeek, range: string): PerformanceSource {
  const base = `https://docs.google.com/spreadsheets/d/${week.workbook_id}/edit`;
  return { sheet: week.sheet_name, range, url: `${base}#gid=${week.sheet_id}&range=${range}` };
}

function metric(values: (number | null)[]): Metric {
  const reported = values.filter((value): value is number => value !== null);
  return { total: reported.length ? reported.reduce((sum, value) => sum + value, 0) : null, weeks: reported.length };
}

export function summarizeDigitalPerformance(weeks: DigitalPerformanceWeek[]) {
  const groups = new Map<string, DigitalPerformanceWeek[]>();
  for (const week of weeks) {
    const key = JSON.stringify([week.workbook_id, week.sheet_id, week.source_market, week.source_channel, week.week_start.slice(0, 4)]);
    const group = groups.get(key);
    if (group) group.push(week);
    else groups.set(key, [week]);
  }
  return [...groups.values()].map(group => {
    const ordered = group.toSorted((a, b) => a.week_start.localeCompare(b.week_start));
    const first = ordered[0];
    const last = ordered[ordered.length - 1];
    const impressions = metric(ordered.map(week => week.impressions_review ? null : week.impressions));
    const leads = metric(ordered.map(week => week.leads_review ? null : week.completed_form_fill_leads));
    const sessions = metric(ordered.map(week => week.sessions_review ? null : week.website_sessions));
    const sessionsToReview = ordered.flatMap(week => week.sessions_review ? [{
      week: week.week_start, reported: week.website_sessions, reason: week.sessions_review,
      source: sheetSource(week, week.sessions_cell),
    }] : []);
    const review = (field: 'leads_review' | 'impressions_review') => ordered.flatMap(week => {
      const reason = week[field];
      return reason ? [{
        week: week.week_start, reason, source: sheetSource(week, week.source_range),
        reported: field === 'leads_review' ? week.completed_form_fill_leads : week.impressions,
      }] : [];
    });
    const paired = ordered.filter(week => !week.impressions_review && !week.leads_review &&
      week.impressions !== null && week.impressions > 0 && week.completed_form_fill_leads !== null);
    const denominator = metric(paired.map(week => week.impressions)).total;
    const numerator = metric(paired.map(week => week.completed_form_fill_leads)).total;
    return {
      year: Number(first.week_start.slice(0, 4)), marketLabel: first.source_market, channel: first.product_name ?? first.source_channel,
      vendor: first.vendor ?? null, sourceChannel: first.source_channel,
      firstWeek: first.week_start, lastWeekEnd: last.week_end, weeks: ordered.length,
      impressions, leads, sessions,
      pairedWeeks: paired.map(week => week.week_start),
      pairedImpressions: denominator, pairedLeads: numerator,
      leadsPerMillionImpressions: denominator && numerator !== null ? numerator * 1_000_000 / denominator : null,
      leadsToReview: review('leads_review'), impressionsToReview: review('impressions_review'),
      sessionsToReview,
      source: sheetSource(first, first.source_range.split(':')[0] + ':' + last.source_range.split(':')[1]),
    };
  }).sort((a, b) => b.year - a.year || a.marketLabel.localeCompare(b.marketLabel) || a.channel.localeCompare(b.channel));
}

const fields = 'source_market,source_channel,product_name,vendor,week_start,week_end,impressions,website_sessions,completed_form_fill_leads,sessions_review,leads_review,impressions_review,workbook_id,sheet_id,sheet_name,source_range,sessions_cell';
type PerformanceScope = { clientId: string; marketId: string; orderYear: number };

async function readPerformance(
  admin: OrderRuntime['admin'],
  scope: PerformanceScope,
  period: PerformancePeriod,
  marketIds: string[],
  sourceChannel?: string,
) {
  const now = new Date().toISOString().slice(0, 10);
  const through = [`${scope.orderYear}-12-31`, now, period.through ?? now].sort()[0];
  const from = period.from;
  const weeks: DigitalPerformanceWeek[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    let query = admin.from('ff_digital_performance_weeks').select(fields)
      .eq('client_id', scope.clientId).in('market_id', marketIds).lte('week_end', through);
    if (sourceChannel) query = query.eq('source_channel', sourceChannel);
    if (from) query = query.gte('week_start', from);
    const { data, error } = await query.order('week_start').order('workbook_id').order('sheet_id')
      .order('source_market').order('source_channel').range(offset, offset + pageSize - 1);
    if (error) throw new StorageError('Could not load measured digital performance.');
    weeks.push(...(data ?? []));
    if ((data?.length ?? 0) < pageSize) break;
  }
  return { ...scope, from: from ?? null, through, rows: summarizeDigitalPerformance(weeks) };
}

export function loadDigitalPerformance(admin: OrderRuntime['admin'], scope: PerformanceScope, period: PerformancePeriod = {}) {
  return readPerformance(admin, scope, period, [scope.marketId]);
}

// Only the service supplies peer market IDs, from the current user's client directory.
export async function loadBuyPerformance(
  admin: OrderRuntime['admin'], scope: PerformanceScope, period: PerformancePeriod,
  sourceChannel: string, clientMarketIds: string[],
) {
  const local = await readPerformance(admin, scope, period, [scope.marketId], sourceChannel);
  const hasLocalOutcomes = local.rows.some(row => row.leads.weeks > 0);
  const peerIds = scope.clientId === 'epic3' && !hasLocalOutcomes
    ? [...new Set(clientMarketIds)].filter(id => id !== scope.marketId) : [];
  const peers = peerIds.length ? (await readPerformance(admin, scope, period, peerIds, sourceChannel)).rows : [];
  return {
    ...local, sourceChannel, evidenceScope: hasLocalOutcomes ? 'local' : peers.some(row => row.leads.weeks > 0) ? 'other_epic3_markets' : 'no_history',
    peerRows: peers,
    metricNote: epic3DigitalProduct(scope.clientId, sourceChannel)?.name === 'Premium CTV'
      ? 'The EPIC3 pivot includes MNTN conversions and assists together. Check the MNTN vendor worksheet for separate outcomes. Delivery includes CTV and multi-touch display.'
      : 'Source-channel totals can include multiple vendors. Use a verified package match before attributing results.',
  };
}

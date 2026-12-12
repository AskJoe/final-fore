import { strict as assert } from 'node:assert';
import test from 'node:test';
import { createClient } from '@supabase/supabase-js';
import { loadBuyPerformance, summarizeDigitalPerformance, type DigitalPerformanceWeek } from '../lib/orders/digital-performance';
import { normalizeEpic3Performance } from '../scripts/prepare-epic3-performance';

const baseline: DigitalPerformanceWeek = {
  source_market: 'Merrillville', source_channel: 'Disney CTV',
  week_start: '2026-03-23', week_end: '2026-03-29', impressions: 100_000,
  website_sessions: 20_000_025, completed_form_fill_leads: 2.25,
  sessions_review: 'Verify tracking source.', workbook_id: 'workbook', sheet_id: 1,
  sheet_name: 'EPIC3 2026', source_range: 'C4:E4', sessions_cell: 'D4',
};

test('digital summaries retain flagged sessions as source evidence and omit them from rate comparisons', () => {
  const [result] = summarizeDigitalPerformance([baseline, {
    ...baseline, week_start: '2026-03-30', week_end: '2026-04-05',
    source_range: 'F4:H4', sessions_cell: 'G4', sessions_review: null,
    website_sessions: 0, impressions: 100_000, completed_form_fill_leads: 0.75,
  }]);
  assert.deepEqual(result.sessions, { total: 0, weeks: 1 });
  assert.equal(result.sessionsToReview[0].reported, 20_000_025);
  assert.match(result.sessionsToReview[0].source.url, /range=D4$/);
  assert.match(result.source.url, /range=C4:H4$/);
  assert.equal(result.leads.total, 3);
  assert.equal(result.leadsPerMillionImpressions, 15);
});

test('missing numerator or denominator stays missing and changed source labels have distinct coverage', () => {
  const rows = summarizeDigitalPerformance([
    { ...baseline, source_market: 'Elgin', impressions: null, completed_form_fill_leads: 4 },
    { ...baseline, source_market: 'Chicagoland', impressions: 0, completed_form_fill_leads: null },
  ]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].impressions.total, 0);
  assert.equal(rows[0].leads.total, null);
  assert.equal(rows[1].impressions.total, null);
  assert.ok(rows.every(row => row.leadsPerMillionImpressions === null));
});

test('missing buy outcomes use only authorized same-client peers, while a measured zero stays local', async () => {
  const requests: URLSearchParams[] = [];
  const measured = { ...baseline, source_channel: 'Premium CTV', completed_form_fill_leads: 3 };
  let localLeads: number | null = null;
  const db = createClient('http://localhost:54321', 'fixture-key', {
    global: { fetch: async input => {
      const query = new URL(String(input)).searchParams;
      requests.push(query);
      const rows = query.get('market_id') === 'in.(austin)'
        ? [{ ...measured, source_market: 'Austin', completed_form_fill_leads: localLeads }]
        : [measured];
      return Response.json(rows);
    } },
  });
  const scope = { clientId: 'epic3', marketId: 'austin', orderYear: 2027 };
  const dates = { from: '2026-03-01', through: '2026-04-01' };
  const read = (clientId = 'epic3') =>
    loadBuyPerformance(db, { ...scope, clientId }, dates, 'Premium CTV', ['austin', 'boise', 'boise']);
  const missing = await read();
  assert.equal(missing.evidenceScope, 'other_epic3_markets');
  assert.equal(missing.rows[0].leads.total, null);
  assert.equal(missing.peerRows[0].leads.total, 3);
  assert.deepEqual(requests.map(q => q.get('market_id')), ['in.(austin)', 'in.(boise)']);
  for (const query of requests) {
    assert.equal(query.get('client_id'), 'eq.epic3');
    assert.equal(query.get('source_channel'), 'eq.Premium CTV');
    assert.equal(query.get('week_start'), 'gte.2026-03-01');
    assert.equal(query.get('week_end'), 'lte.2026-04-01');
  }
  requests.length = 0;
  assert.equal((await read('other-client')).evidenceScope, 'no_history');
  assert.equal(requests.length, 1);
  localLeads = 0;
  requests.length = 0;
  const zero = await read();
  assert.equal(zero.evidenceScope, 'local');
  assert.equal(zero.rows[0].leads.total, 0);
  assert.deepEqual(zero.peerRows, []);
  assert.equal(requests.length, 1);
});

function snapshot(grandLead: number) {
  const metrics = ['SUM of Impressions', 'SUM of Website Sessions', 'SUM of COMPLETED FORM FILL LEADS'];
  return { workbookId: 'workbook', tabs: [{ sheetId: 1, name: 'EPIC3 2026', values: [
    [null, null, 'Date', 'Values'],
    [null, null, '74 - 03/23/26 - 03/29/26', null, null, 'Grand Total'],
    ['Market (formula)', 'Channel (formula)', ...metrics, ...metrics],
    ['Merrillville', 'Disney CTV', 20, 20_000_025, 1.25],
    [null, 'Broadcast Radio', 5, 9, 0],
    ['Merrillville Total', null, 25, 20_000_034, 1.25],
    ['Other', 'ESPN App', 0, null, 1.5],
    ['Other Total', null, 0, null, 1.5],
    ['Grand Total', null, 25, 20_000_034, grandLead, 25, 20_000_034, grandLead],
  ] }] };
}

test('EPIC3 import reconciles detail without double-counting totals or assigning Other to a market', () => {
  const { details, excluded } = normalizeEpic3Performance(snapshot(2.75));
  assert.equal(details.length, 2);
  assert.equal(excluded.broadcast, 1);
  assert.deepEqual([...excluded.unmappedMarkets], ['Other']);
  assert.equal(details[0].market_id, 'epic3-merrillville-valparaiso');
  assert.ok(details[0].sessions_review);
  assert.equal(details[0].source_range, 'C4:E4');
  assert.equal(details[1].market_id, null);
  assert.equal(details[1].website_sessions, null);
  assert.throws(() => normalizeEpic3Performance(snapshot(25)), /do not reconcile/);
});

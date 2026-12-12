import assert from 'node:assert/strict';
import test from 'node:test';
import { annotateDisneyEvidence, reconcilePerformance } from '../scripts/prepare-epic3-performance';
import { summarizeDigitalPerformance } from '../lib/orders/digital-performance';
import { epic3DigitalProduct } from '../lib/orders/epic3-digital-product';

const base = {
  client_id: 'epic3', market_id: 'market', source_market: 'Test', source_channel: 'Disney CTV',
  week_start: '2025-03-31', week_end: '2025-04-06', impressions: 2500,
  completed_form_fill_leads: 5, website_sessions: 18, sessions_review: null,
  workbook_id: 'workbook', sheet_id: 7, sheet_name: 'EPIC3 2025', source_range: 'C4:E4', sessions_cell: 'D4',
};
const label = '46 - 03/31/25 - 04/06/25';
function snapshot(forms: string) {
  const headers = Array<string>(20).fill('');
  headers[1] = 'Date';
  headers[3] = 'Impressions';
  headers.splice(14,4,'Channel (formula)','Market (formula)','Ownership Group (formula)','COMPLETED FORM FILL LEADS');
  headers[19] = 'Website Sessions';
  const fields = Array<string>(20).fill('');
  fields[0] = '2025';
  fields[1] = label;
  fields[3] = '2,500.00';
  fields.splice(14,4,'Disney CTV','Test','EPIC3',forms);
  fields[19] = '18';
  return {
    meta: {sheet:'Artsai WM', url:'https://docs.google.com/spreadsheets/d/workbook/edit',
      recordCount:1,snapshotAt:'2026-01-01',sourceSHA256:'fixture'},
    headers, records: [[4,fields,[]]] as [number, string[], string[]][],
  };
}

test('blank lead cells and matching vendor conversions never become verified leads', () => {
  const checked = reconcilePerformance([base],snapshot(''));
  const disney = { workbookId: 'workbook', sheetId: 9, name: 'Disney',
    columns: ['Date','Conversion (KPI 2  Innovid)','Market','Owner'],
    entries: [[8,label,2,'Test','EPIC3'],[9,label,3,'Test','EPIC3'],[10,label,1,'Another','EPIC3']] };
  assert.equal(annotateDisneyEvidence(checked,disney),1);
  const [summary] = summarizeDigitalPerformance(checked);
  assert.equal(summary.leads.total,null);
  assert.equal(summary.leadsToReview[0].reported,5);
  assert.match(summary.leadsToReview[0].reason,/H8:H9/);
  assert.equal(summary.leadsPerMillionImpressions,null);
  assert.throws(()=>annotateDisneyEvidence(checked,{...disney,workbookId:'another'}),/Wrong Disney/);
});

test('matched zeros count, blank versus zero is held and yield uses only paired weeks', () => {
  const [zero] = reconcilePerformance([{...base,completed_form_fill_leads:0}],snapshot('0'));
  const [held] = reconcilePerformance([{...base,completed_form_fill_leads:0}],snapshot(''));
  assert.equal(zero.leads_review,null);
  assert.ok(held.leads_review);
  const [report] = summarizeDigitalPerformance([zero,
    {...held,week_start:'2025-04-07',week_end:'2025-04-13',source_range:'F4:H4'},
    {...base,week_start:'2025-04-14',week_end:'2025-04-20',source_range:'I4:K4',impressions:null},
  ]);
  assert.deepEqual(report.pairedWeeks,['2025-03-31']);
  assert.equal(report.leadsPerMillionImpressions,0);
  assert.equal(report.leads.total,5);
  assert.equal(report.impressions.total,5000);
});

test('source, date, ownership and product mismatches stay out of verified outcomes', () => {
  const s = snapshot('5');
  s.records[0][1][16] = 'other';
  assert.throws(()=>reconcilePerformance([base],s),/No matching/);
  assert.ok(reconcilePerformance([{...base,week_end:'2025-04-07'}],snapshot('5'))[0].leads_review);
  assert.ok(reconcilePerformance([base],snapshot('4.95'))[0].leads_review);
  assert.throws(()=>reconcilePerformance([{...base,workbook_id:'another'}],snapshot('5')),/does not match/);
  assert.equal(epic3DigitalProduct('epic3','CTV'),null);
  assert.equal(epic3DigitalProduct('epic3','Premium CTV')?.firm,'MNTN');
  assert.equal(epic3DigitalProduct('epic3','OTT & PreRoll Blend')?.firm,'iHeart');
});

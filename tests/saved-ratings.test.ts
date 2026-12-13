import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptRadioEstimate,ratingReview} from '../lib/orders/ratings-review';
import {projectDocument} from '../lib/order-assistant/projection';
import type {OrderLine,OrderDocument} from '../lib/orders/store';

const period='Nielsen Radio Spring 2026 (less than 1 year standard)';
const rows=[2400,2900,3500,3300].map((people,i)=>({station:'TEST-FM',slot:'M-F '+(6+i)+'a-'+(7+i)+'a',people,period,book:'TEST Metro | '+period,demo:'Adults 35-64'}));
const line:OrderLine={id:'14',marketId:'epic3-test',media:'Radio',station:'TEST-FM',program:'M-F 6a-10a',days:'M-F',start:'2027-02-22',end:'2027-03-28',format:'',rate:3000,quantity:50,amount:null,impressions:125000,audience:2500,noCharge:false,notes:'Buyer comment',workbook:{weekly:'10 10 10 10 10',internalNotes:'Already requested',vendor:'Test',terms:'Submitted rate',fixedCPM:null}};
const expected={imps:151250,basis:'Nielsen · Spring 2026 · A35-64',hours:'Equal rotation · 6a 2,400, 7a 2,900, 8a 3,500, 9a 3,300'};
test('Order and assistant keep saved figures until explicit acceptance',()=>{
 const review=ratingReview(line,2027,rows);
 assert.equal(review.status,'different');
 assert.equal(review.savedCpmCents,1200);
 assert.equal(review.estimate.cpm,'$9.92');
 const updated=acceptRadioEstimate(line,2027,rows,expected);
 const visible=projectDocument({lines:[updated]} as OrderDocument).lines[0];
 assert.equal(visible.impressions,151250);
 assert.equal(visible.audience,3025);
 assert.equal(visible.calculatedCpm,992);
 assert.equal(visible.workbook?.internalNotes,line.workbook?.internalNotes);
 assert.equal(visible.rate,line.rate);
 assert.equal(visible.quantity,line.quantity);
 assert.equal(ratingReview(visible,2027,rows).status,'matched');
 assert.equal(line.impressions,125000);
});
test('Reject mixed books, changes to reviewed data, wrong days, and nonradio edits',()=>{
 for(const bad of [rows.slice(1),rows.map(r=>({...r,book:'SP26/FA25'})),rows.map(r=>({...r,people:r.people+5}))])
  assert.throws(()=>acceptRadioEstimate(line,2027,bad,expected));
 for(const bad of [{...line,days:'Sa'},{...line,media:'Digital' as const},{...line,media:'TV' as const}])
  assert.throws(()=>acceptRadioEstimate(bad,2027,rows,expected));
 assert.throws(()=>acceptRadioEstimate(line,2027,rows,{...expected,hours:'old'}));
});

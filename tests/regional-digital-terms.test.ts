import assert from 'node:assert/strict';
import test from 'node:test';
import {amendDigitalOrder} from '../app/campaign/region/digital-terms';
import {orderLineCharges} from '../lib/orders/metrics';
import {cleanOrderDocument,type RegionalOrder} from '../lib/orders/store';

const marketId='test-market';
const scope={workflow:'broadcast' as const,marketIds:[marketId]};
const document=cleanOrderDocument({lines:[
 {id:'video',marketId,media:'Digital',station:'Previous vendor',program:'YouTube Video',format:'Video',
  start:'2027-03-08',end:'2027-05-30',days:'M-Su',amount:500000,impressions:357143,notes:'Flight note'},
 {id:'other',marketId,media:'Digital',station:'Other vendor',program:'Display',amount:100000}
]},scope);
const order={...scope,document} as RegionalOrder;
const quote={firm:'In-house',replacesLineId:'video',line:{...document.lines[0],id:'verified-digital:quote',
 amount:433217,feeBasisPoints:1500,impressions:866434}};

test('verified digital terms reprice the saved line in place and fit the market cap',()=>{
 const [updated,other]=amendDigitalOrder(order,[quote],598200).lines;
 assert.equal(updated.id,'video');
 assert.equal(updated.station,'In-house');
 assert.equal(updated.workbook?.vendor,'In-house');
 assert.equal(updated.days,'M-Su');
 assert.equal(updated.notes,'Flight note');
 assert.equal(updated.calculatedCpm,500);
 assert.deepEqual(orderLineCharges(updated),{media:433217,fee:64983,due:498200});
 assert.equal(other,document.lines[1]);
});

test('verified digital terms reject unmatched flights, duplicate targets and excess spend',()=>{
 assert.throws(()=>amendDigitalOrder(order,[{...quote,line:{...quote.line,end:'2027-05-29'}}],600000),/does not match/);
 assert.throws(()=>amendDigitalOrder(order,[quote,quote],600000),/does not match/);
 assert.throws(()=>amendDigitalOrder(order,[quote],598199),/fit its budget/);
 assert.throws(()=>amendDigitalOrder(order,[{...quote,line:{...quote.line,amount:500000}}],700000),/placement’s budget/);
});

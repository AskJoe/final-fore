import assert from 'node:assert/strict';
import test from 'node:test';
import {projectBudgetFees} from '../app/campaign/region/budget-fees';
import {orderLineCharges,splitInclusiveBudget} from '../lib/orders/metrics';
import {cleanOrderDocument} from '../lib/orders/store';

const marketId='market';
const scope={marketIds:[marketId],workflow:'broadcast' as const};
const doc=cleanOrderDocument({lines:[
 {id:'video',marketId,media:'Digital',station:'In-house',program:'YouTube Video',amount:433217,
  feeBasisPoints:1500,impressions:866434},
 {id:'display',marketId,media:'Digital',program:'Core Display',amount:1020500,impressions:503478},
 {id:'partner',marketId,media:'Digital',program:'CTV',amount:400000,
  feeBasisPoints:1500,inclusiveCapCents:460000,impressions:50000},
]},scope);

test('budget-based fees are deducted from the existing total while zero-fee lines are preserved',()=>{
 const {document,count,oldFee,newFee}=projectBudgetFees(doc);
 assert.equal(count,2);
 assert.equal(oldFee,124983);
 assert.equal(newFee,143730);
 const [video,display,partner]=document.lines;
 assert.deepEqual(orderLineCharges(video),{media:423470,fee:74730,due:498200});
 assert.equal(video.impressions,846940);
 assert.equal(video.calculatedCpm,500);
 assert.equal(display,doc.lines[1]);
 assert.deepEqual(orderLineCharges(partner),{media:391000,fee:69000,due:460000});
 assert.equal(partner.impressions,50000);
 assert.equal(projectBudgetFees(cleanOrderDocument(document,scope)).count,0);
});

test('legacy net fees and budget-based fees are distinct and both round to the original cap',()=>{
 assert.deepEqual(splitInclusiveBudget(1010,1500),{base:878,fee:132});
 assert.deepEqual(splitInclusiveBudget(1010,1500,'client-budget'),{base:858,fee:152});
 const invalid={...doc,lines:[{...doc.lines[0],feeBasis:'client-budget'}]};
 assert.throws(()=>cleanOrderDocument(invalid,scope),/client budget/);
});

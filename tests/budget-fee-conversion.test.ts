import assert from 'node:assert/strict';
import test from 'node:test';
import {projectBudgetFees} from '../app/campaign/region/budget-fees';
import {orderLineCharges,splitInclusiveBudget} from '../lib/orders/metrics';
import {cleanOrderDocument} from '../lib/orders/store';

const marketId='market';
const scope={marketIds:[marketId],workflow:'broadcast' as const};
const doc=cleanOrderDocument({lines:[
 {id:'video',marketId,media:'Digital',station:'In-house',program:'YouTube Video',amount:423470,
  feeBasisPoints:1500,feeBasis:'client-budget',inclusiveCapCents:498200,impressions:846940},
 {id:'display',marketId,media:'Digital',program:'Core Display',amount:1020500,impressions:503478},
 {id:'partner',marketId,media:'Digital',program:'CTV',amount:391000,
  feeBasisPoints:1500,feeBasis:'client-budget',inclusiveCapCents:460000,impressions:50000},
 {id:'tv',marketId,media:'TV',rate:4500,quantity:8},
 {id:'radio',marketId,media:'Radio',rate:10000,quantity:20},
 {id:'net',marketId,media:'Digital',amount:300000,feeBasisPoints:1500},
]},scope);

test('convert only budget-based 15% fees to net media and preserve broadcast, fee-free and net lines',()=>{
 const {document,count,oldFee,newFee}=projectBudgetFees(doc);
 assert.equal(count,2);
 assert.equal(oldFee,143730);
 assert.equal(newFee,124983);
 const [video,display,partner]=document.lines;
 assert.deepEqual(orderLineCharges(video),{media:433217,fee:64983,due:498200});
 assert.equal(video.impressions,866434);
 assert.equal(video.feeBasis,undefined);
 assert.equal(video.calculatedCpm,500);
 assert.equal(display,doc.lines[1]);
 assert.deepEqual(orderLineCharges(partner),{media:400000,fee:60000,due:460000});
 assert.deepEqual(document.lines.slice(3),doc.lines.slice(3));
 assert.equal(partner.impressions,50000);
 assert.equal(projectBudgetFees(cleanOrderDocument(document,scope)).count,0);
});

test('legacy net fees and budget-based fees are distinct and both round to the original cap',()=>{
 assert.deepEqual(splitInclusiveBudget(1010,1500),{base:878,fee:132});
 assert.deepEqual(splitInclusiveBudget(1010,1500,'client-budget'),{base:858,fee:152});
 const invalid={...doc,lines:[{...doc.lines[0],inclusiveCapCents:null,feeBasis:'client-budget'}]};
 assert.throws(()=>cleanOrderDocument(invalid,scope),/client budget/);
});

test('Tampa East uses fixed net CPMs and one-cent rounding stays inside the line budget',()=>{
 const video=doc.lines[0];
 const input=cleanOrderDocument({lines:[
  {...video,amount:680000,inclusiveCapCents:800000},
  {...video,id:'sports',program:'YouTube TV - Live Sports',amount:977500,inclusiveCapCents:1150000},
  {...doc.lines[2],amount:110500,inclusiveCapCents:130000},
 ]},scope);
 const {document}=projectBudgetFees(input);
 const [v,s,p]=cleanOrderDocument(document,scope).lines;
 assert.deepEqual(orderLineCharges(v),{media:695652,fee:104348,due:800000});
 assert.equal(v.impressions,1391304);
 assert.deepEqual(orderLineCharges(s),{media:1000000,fee:150000,due:1150000});
 assert.equal(s.impressions,181818);
 assert.deepEqual(orderLineCharges(p),{media:113043,fee:16957,due:130000});
});

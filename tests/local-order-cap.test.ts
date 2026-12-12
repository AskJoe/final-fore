import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanOrderDocument,orderTotal} from '../lib/orders/store';
const scope={workflow:'broadcast' as const,marketIds:['epic3-austin']};
const line={media:'Digital',id:'sample',marketId:scope.marketIds[0],amount:260870,feeBasisPoints:1500,inclusiveCapCents:300000};
test('explicit inclusive fee cap survives an order save and reload',()=>{
  const saved=cleanOrderDocument({lines:[line]},scope);
  assert.equal(orderTotal(cleanOrderDocument(JSON.parse(JSON.stringify(saved)),scope)),300000);
  assert.equal(orderTotal(cleanOrderDocument({lines:[{...line,inclusiveCapCents:undefined}]},scope)),300001);
});
test('inconsistent caps cannot be saved',()=>{
  for(const change of [{amount:280000},{noCharge:true},{media:'TV'},{feeBasisPoints:null}])
    assert.throws(()=>cleanOrderDocument({lines:[{...line,...change}]},scope),/Inclusive budget/);
});

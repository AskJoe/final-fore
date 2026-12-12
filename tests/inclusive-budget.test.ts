import assert from 'node:assert/strict';
import test from 'node:test';
import { splitInclusiveBudget,orderLineCharges } from '../lib/orders/metrics';

test('inclusive budget avoids a second rounding on the fee',()=>{
  assert.deepEqual(splitInclusiveBudget(300000,1500),{base:260870,fee:39130});
  assert.equal(orderLineCharges({noCharge:false,amount:260870,feeBasisPoints:1500,quantity:null,rate:null}).due,300001);
});
test('allocations conserve every cent and reject invalid inputs',()=>{
  for(const bps of [0,500,1500,10000]) for(const cap of [0,1,5,135000,165000,230000,300000]){
    const {base,fee}=splitInclusiveBudget(cap,bps);
    assert.equal(base+fee,cap);
    assert.ok(Math.abs(base*(10000+bps)-cap*10000)<=(10000+bps)/2);
  }
  for(const [amount,rate] of [[-1,1500],[1.2,200],[100,10001],[100,-1],[NaN,0]])
    assert.throws(()=>splitInclusiveBudget(amount,rate),RangeError);
});

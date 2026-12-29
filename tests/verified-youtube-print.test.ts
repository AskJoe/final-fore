import assert from 'node:assert/strict';
import test from 'node:test';
import {clientOrderPlacement} from '../epic3/web/client-order-labels.js';

test('the client order preserves the approved YouTube TV Live Sports placement name',()=>{
 assert.equal(clientOrderPlacement('YouTube TV - Live Sports','In-house'),'YouTube TV - Live Sports');
 assert.equal(clientOrderPlacement('YouTube TV','Jellyfish'),'YouTube TV');
 assert.equal(clientOrderPlacement('YouTube Video','In-house'),'YouTube Video');
});

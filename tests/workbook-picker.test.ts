import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matches,describe,compare} from '../app/campaign/workbook/picker';

const row={vendor:'Tegna',placement:'KVUE · Daybreak',station:'KVUE',show:'Daybreak',label:'Daybreak',terms:'Submitted'};
const a=describe({...row,rate:10000,audience:15338});
test('quote cents convert to dollars and per-spot CPM',()=>{
 assert.equal(a.Rate,100);
 assert.equal(a.CPM,6.52);
 assert.ok(matches(a,{Station:{values:['KTBC','KVUE']},Show:{values:['Daybreak','News']},CPM:{max:'6.52'}},'teGNa day'));
 assert.ok(!matches(a,{Station:{values:['KTBC']},Show:{values:['Daybreak']}},''));
 assert.ok(!matches(a,{CPM:{min:'6.53'}},''));
 assert.ok(!matches(a,{Rate:{max:'99'},Audience:{min:'15000'}},''));
});
test('unknown CPM is never a bargain and sorts last either way',()=>{
 const unknown=describe(row);
 assert.ok(!matches(unknown,{CPM:{max:'10'}},''));
 assert.ok(matches(unknown,{CPM:{values:['Unknown']}},''));
 for(const desc of [false,true])assert.ok(compare(a,unknown,'CPM',desc)<0);
 assert.equal(describe({...row,displayCPM:18.75}).CPM,18.75);
});
test('prior pricing is comparable without supplying a current rate',()=>{
 const prior={...row,priorRate:12500,priorAudience:10000};
 assert.equal(describe(prior).CPM,12.5);
 assert.equal('rate' in prior,false);
 assert.ok(compare(a,describe(prior),'CPM',false)<0);
 assert.ok(compare(a,describe(prior),'CPM',true)>0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {newLine,linesFor,duplicate,validate,type Placement,type Market,type Edits} from '../app/campaign/workbook/model';

const tv:Placement={vendor:'Demo TV',placement:'Evening news',group:'TV',days:'M-F',start:'2027-02-22',end:'2027-03-07',rate:3500,amount:0,weeks:'2 3',audience:1000,terms:'Test',net:false,cpm:0,format:':30'};
const ctv:Placement={...tv,group:'Digital',placement:'Streaming TV',vendor:'Demo CTV',net:true,cpm:58,amount:230000,rate:0,weeks:'',audience:0};
const market:Market={id:'demo',order:'demo',title:'Demo',region:'Mid',revision:1,edits:{},totals:{},budget:300000,reserve:52500,available:247500,summary:'',flight:'',lines:[newLine('12',tv),newLine('26',ctv)]};
const one='new-00000000-0000-4000-8000-000000000001',two='new-00000000-0000-4000-8000-000000000002';
test('fee-inclusive removal and restore preserve the source and reserve',()=>{
 const edits:Edits={'26':{removed:true}};
 const remaining=()=>market.available-linesFor(market,edits).reduce((a,l)=>a+l.amount,0);
 assert(validate(market,edits));assert.equal(remaining(),230000);
 delete edits['26'].removed;
 assert.equal(remaining(),0);assert.equal(market.reserve,52500);
 const restored=linesFor(market,edits)[1];
 assert.deepEqual([restored.net,restored.fee,restored.imps],[200000,30000,34483]);
});
test('duplicates stay independent after original removal and JSON round trip',()=>{
 const edits:Edits={'12':{rate:5000,weeks:'1 2'}};
 edits[one]=duplicate('12',edits);edits['12'].removed=true;
 edits[two]={...duplicate(one,edits),rate:1000};
 assert(validate(market,edits));
 const rows=linesFor(market,JSON.parse(JSON.stringify(edits)));
 assert.deepEqual(rows.slice(1).map(l=>[l.amount,l.imps,l.cpm]),[[15000,3000,'$50.00'],[3000,3000,'$10.00']]);
});
test('digital additions use the selected pricing basis and leave unknown delivery pending',()=>{
 const edits:Edits={[one]:{added:{...ctv,net:false,amount:140000,cpm:14}},[two]:{added:{...ctv,cpm:0}}};
 assert(validate(market,edits));
 const rows=linesFor(market,edits);
 assert.deepEqual([rows[2].gross,rows[2].fee,rows[2].imps],[140000,0,100000]);
 assert.equal(rows[3].imps,undefined);assert.equal(rows[3].cpm,'Pending');
});
test('reject invalid weeks, missing vendors, out-of-scope copies and altered worksheet identity',()=>{
 for(const added of [{...tv,weeks:'2 2 1'},{...tv,vendor:''},{...tv,rate:-10},{...tv,end:'2027-02-30'}]){
  assert(!validate(market,{[one]:{added}}));
 }
 assert(!validate(market,{[one]:{copy:'99'}}));
 assert(!validate(market,{'12':{added:tv}}));
});

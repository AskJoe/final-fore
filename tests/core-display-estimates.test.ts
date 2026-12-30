import test from 'node:test';
import assert from 'node:assert/strict';
import {displayEstimate,recalculateDisplay} from '../app/campaign/region/core-display';
import {cleanOrderDocument,orderTotal} from '../lib/orders/store';

function draft(marketId:string,amount:number,impressions:number){
 return cleanOrderDocument({lines:[
  {id:'display',marketId,media:'Digital',station:'iHeart',program:'Core Display',amount,impressions,
   workbook:{vendor:'iHeart',terms:'$11.50 gross · estimated',fixedCPM:11.5,weekly:'',internalNotes:''}},
  {id:'other',marketId,media:'Digital',program:'ESPN',amount:63525,feeBasisPoints:1500,impressions:176458},
  {id:'tv',marketId,media:'TV',program:'News',rate:20000,quantity:11,impressions:196900},
  {id:'radio',marketId,media:'Radio',program:'Drive',rate:10000,quantity:20},
 ]},{marketIds:[marketId],workflow:'broadcast'});
}

test('Core Display uses gross cents at the saved CPM and preserves unrelated lines',()=>{
 for(const [market,amount,prior,expected] of [
  ['epic3-iowa-city-cedar-rapids',1020500,503478,887391],
  ['epic3-springfield-ozarks',992175,962326,862761],
 ] as const){
  const doc=draft(market,amount,prior);
  const result=recalculateDisplay(doc);
  assert.deepEqual(result.lines[0],{...doc.lines[0],impressions:expected,calculatedCpm:1150});
  assert.deepEqual(result.lines.slice(1),doc.lines.slice(1));
  assert.equal(orderTotal(result),orderTotal(doc));
  assert.equal(displayEstimate(result.lines[0]),undefined);
  assert.throws(()=>recalculateDisplay(result),/Review/);
 }
});

test('Core Display excludes other markets, quoted inventory, fee lines and ambiguous targets',()=>{
 const doc=draft('epic3-springfield-ozarks',115000,40000);
 const line=doc.lines[0];
 assert.equal(displayEstimate(line)?.impressions,100000);
 assert.equal(displayEstimate({...line,marketId:'epic3-cleveland'}),undefined);
 assert.equal(displayEstimate({...line,feeBasisPoints:1500}),undefined);
 assert.equal(displayEstimate({...line,source:{kind:'digital',id:'quoted',label:'Guaranteed'}}),undefined);
 assert.equal(displayEstimate({...line,workbook:{...line.workbook!,fixedCPM:12}}),undefined);
 assert.throws(()=>recalculateDisplay({...doc,lines:[line,{...line,id:'other'}]}),/Review/);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {makeRegionalSheet,rationaleSheetBatch} from '../lib/order-assistant/regional-sheet-layout';
import type {SavedRationale} from '../lib/order-assistant/order-rationale';

const market='epic3-austin';
const sheetId=123;
const seeded=makeRegionalSheet(sheetId,'South rationale sheet',[
  {id:market,title:'Austin'},
  {id:'epic3-oklahoma-city',title:'Oklahoma City'},
]);
const namedRanges=seeded.flatMap(request=>request.addNamedRange?
  [(request.addNamedRange as {namedRange:{name:string;range:Record<string,number>}}).namedRange]:[]);
const metadata={namedRanges,sheets:[{properties:{sheetId,gridProperties:{rowCount:407,columnCount:21}}}]};
const rationale:SavedRationale={
  summary:'Keep the early show and add two spots.',
  reasons:[{title:'Maintain coverage',detail:'The evening slot supplies more impressions per spot.'}],
  verification:['Confirm spot availability.'],
  currentRevision:2,draftRevision:3,createdAt:'2026-12-20T20:00:00Z',
  comparison:{
    scope:'Broadcast',
    metrics:[
      {key:'impressions',current:100000,proposed:120000,index:120},
      {key:'spots',current:4,proposed:6,index:150},
      {key:'cost',current:10000,proposed:12000,index:120},
      {key:'cpm',current:100,proposed:100,index:100},
      {key:'weeklySpots',current:2,proposed:3,index:150},
    ],
    changes:[{label:'KXAN · Evening news',current:4,proposed:6}],
  },
};

test('publishing writes the complete rationale and both native charts inside the selected market’s ranges',()=>{
  const batch=rationaleSheetBatch(metadata,market,'Austin',rationale,true);
  assert.equal(batch.sheetId,sheetId);
  assert.equal(batch.rowNumber,3);
  const writes=batch.requests.filter(request=>request.updateCells).map(request=>request.updateCells) as
    {range:Record<string,number>;rows:{values:unknown[]}[]}[];
  assert.equal(writes.length,2);
  assert.deepEqual(writes[0].range,{sheetId,startRowIndex:3,endRowIndex:35,startColumnIndex:0,endColumnIndex:5});
  assert.deepEqual(writes[1].range,namedRanges[1].range);
  const data=JSON.stringify(writes);
  for(const text of ['120,000','Confirm spot availability.','Keep the early show and add two spots.',
    'KXAN · Evening news','The evening slot supplies more impressions per spot.']) assert.ok(data.includes(text),text);
  const charts=batch.requests.flatMap(request=>request.addChart?[(request.addChart as {chart:{
    chartId:number;spec:{title:string;hiddenDimensionStrategy:string};
  }}).chart]:[]);
  assert.equal(charts.length,2);
  assert.ok(charts.every(chart=>chart.spec.hiddenDimensionStrategy==='SHOW_ALL'));
  assert.match(charts[0].spec.title,/Campaign performance comparison/);
  assert.match(charts[1].spec.title,/Spots by station and program/);
  const populated={...metadata,sheets:[{...metadata.sheets[0],charts}]};
  const repeated=rationaleSheetBatch(populated,market,'Austin',rationale,false);
  assert.equal(repeated.requests.filter(request=>request.addChart).length,0);
  assert.equal(repeated.requests.filter(request=>request.updateChartSpec).length,2);
  assert.equal(repeated.requests.filter(request=>request.updateEmbeddedObjectPosition).length,2);
});

test('blocks publishing when a market or its chart data overlap another market',()=>{
  assert.throws(()=>rationaleSheetBatch(metadata,'epic3-boise','Boise',rationale,false),/missing or ambiguous/);
  const broken={...metadata,namedRanges:namedRanges.map((item,index)=>index===3?{...item,range:namedRanges[1].range}:item)};
  assert.throws(()=>rationaleSheetBatch(broken,market,'Austin',rationale,false),/overlaps another market/);
});

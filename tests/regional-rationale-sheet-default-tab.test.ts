import assert from 'node:assert/strict';
import test from 'node:test';
import {rationaleSheetBatch} from '../lib/order-assistant/regional-sheet-layout';
import type {SavedRationale} from '../lib/order-assistant/order-rationale';

test('publishes on the default tab when Google omits zero sheet IDs from named ranges',()=>{
  const metadata={
    sheets:[{properties:{sheetId:0,gridProperties:{rowCount:407,columnCount:18}}}],
    namedRanges:[
      {name:'ff_market_epic3_boise',range:{startRowIndex:2,endRowIndex:35,endColumnIndex:15}},
      {name:'ff_chart_epic3_boise',range:{endRowIndex:407,startColumnIndex:15,endColumnIndex:18}},
    ],
  };
  const rationale:SavedRationale={
    summary:'Saved comparison',
    reasons:[{title:'Review the existing order',detail:'The placement count is unchanged.'}],
    verification:[],
    currentRevision:2,draftRevision:1,createdAt:'2026-12-20T20:00:00Z',
    comparison:{scope:'Broadcast',metrics:[{key:'spots',current:4,proposed:4,index:100}],changes:[]},
  };
  const batch=rationaleSheetBatch(metadata,'epic3-boise','Boise',rationale,false);
  assert.equal(batch.sheetId,0);
  assert.equal(batch.rowNumber,3);
  assert.equal(batch.requests.filter(request=>request.addChart).length,2);
});

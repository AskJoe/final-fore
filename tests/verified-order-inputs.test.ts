import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verifiedInputs} from '../lib/orders/verified-inputs';
import {verifyChangedOrderInputs} from '../lib/orders/quote-check';
import {verifiedDigitalResearch} from '../lib/orders/sources';
import {assignmentCount,weeklyAssignmentCounts} from '../lib/orders/spot-assignments';
import {cleanOrderDocument,type OrderDocument} from '../lib/orders/store';
import type {OrderRuntime} from '../lib/orders/runtime';
import {heatMapDataset} from '../app/campaign/workbook/view/dataset';

const scope={clientId:'fixture',marketId:'epic3-austin',year:2027};
const id='1c61a5dc-a548-4d0d-b12f-1ceb671ed59f';
const digital={product:'Streaming placement',vendor:'Verified vendor',format:':30',
  start:'2027-02-22',end:'2027-03-07',amount:10_000,feeBasisPoints:1500,impressions:20_000};
const record={id,source_ref:'Verified package',verified_at:'2026-12-20T00:00:00Z',payload:digital};
const scopeWithMarkets={...scope,marketIds:[scope.marketId],workflow:'broadcast' as const};
const document:OrderDocument={number:'',date:'',clientName:'Fixture',vendor:'',rep:'',buyer:'',buyerEmail:'',
  billing:'',terms:'',start:'2027-02-22',end:'2027-03-14',notes:'',lines:[]};

function db(records:unknown[],code?:string) {
  const filters:Record<string,unknown>={};
  const client={from(table:string){
    assert.equal(table,'ff_verified_order_inputs');
    return {select(){return this;},eq(key:string,value:unknown){filters[key]=value;return this;},order(){return this;},
      async range(){return code?{data:null,error:{code}}:{data:filters.kind==='digital-quote'?records:[],error:null};}};
  }};
  return {client:client as unknown as OrderRuntime['admin'],filters};
}

test('verified quote lookup is scoped and distinguishes a missing table from empty results',async()=>{
  const fake=db([record]);
  assert.deepEqual((await verifiedInputs(fake.client,scope,'digital-quote')).records,[record]);
  assert.deepEqual(fake.filters,{client_id:scope.clientId,market_id:scope.marketId,year:scope.year,kind:'digital-quote'});
  assert.equal((await verifiedInputs(db([],'PGRST205').client,scope,'digital-quote')).available,false);
  assert.deepEqual(await verifiedInputs(db([]).client,scope,'digital-quote'),{available:true,records:[]});
  await assert.rejects(verifiedInputs(db([{...record,payload:{...digital,feeBasisPoints:null}}]).client,scope,'digital-quote'),/invalid fields/);
});

test('new Digital terms must match the database and unchanged saved prices need no lookup',async()=>{
  const query={...scope,q:'',page:1,sheet:'digital',workflow:'broadcast' as const};
  const research=verifiedDigitalResearch([record],query,true);
  const line=research.rows[0].line!;
  assert.equal(line.amount,10000);
  assert.equal(line.feeBasisPoints,1500);
  assert.equal(verifiedDigitalResearch([],query,true).availability,'missing');
  const draft={...document,lines:[line]};
  await verifyChangedOrderInputs(db([record]).client,{} as never,{} as never,scope,draft);
  await assert.rejects(verifyChangedOrderInputs(db([record]).client,{} as never,{} as never,scope,
    {...draft,lines:[{...line,amount:10001}]}),/No verified database terms/);
  await verifyChangedOrderInputs(db([],'PGRST205').client,{} as never,{} as never,scope,draft,draft);
});

test('saved exact dates and unassigned spots survive a read and preserve weekly counts',()=>{
  const spots={dated:{'2027-02-22':2,'2027-03-08':1},weekly:{'2027-02-22':2},pending:1};
  assert.equal(assignmentCount(spots),6);
  assert.deepEqual(weeklyAssignmentCounts(spots),{'2027-02-22':4,'2027-03-08':1});
  const line={id:'news',marketId:scope.marketId,media:'TV',station:'KXAN',program:'M-F 5P News',format:'30',
    days:'M-F',start:document.start,end:document.end,rate:47500,quantity:6,amount:null,impressions:120000,
    noCharge:false,notes:'',weeks:2,spotAssignments:spots};
  const saved=cleanOrderDocument({...document,lines:[line]},scopeWithMarkets);
  assert.deepEqual(saved.lines[0].spotAssignments,spots);
  const dataset=heatMapDataset(saved,{market:'Austin',marketId:scope.marketId,orderId:id,campaign:'fixture',year:scope.year,revision:7,budget:9900000});
  assert.deepEqual(dataset.krista.picks['saved:news'].weekly,[4,0,1]);
  assert.equal(dataset.krista.picks['saved:news'].cost,285000);
  assert.equal(dataset.krista.revision,7);
});

test('an approved price above last year stays approved and retains the original quote',()=>{
  const line={id:'news',marketId:scope.marketId,media:'TV',station:'KXAN',program:'M-F 5P News',format:'30',
    days:'M-F',start:document.start,end:document.end,rate:44000,quantity:3,amount:null,impressions:60000,
    noCharge:false,notes:'',rateApproval:{recordId:id,originalRate:47500,rate:44000}};
  const saved=cleanOrderDocument({...document,lines:[line]},scopeWithMarkets);
  const dataset=heatMapDataset(saved,{market:'Austin',marketId:scope.marketId,orderId:id,campaign:'fixture',year:scope.year,revision:8,budget:9900000,
    priorRates:{TV:[{station:'KXAN',program:'M-F 5P News',format:'30',days:'M-F',rate:40000}]}});
  const card=dataset.cards[0];
  assert.equal(card.priorRate,40000);
  assert.equal(card.quote,47500);
  assert.equal(card.negotiated,44000);
  assert.equal(card.negotiationTarget,null);
  assert.equal(dataset.krista.picks['saved:news'].cost,132000);
});

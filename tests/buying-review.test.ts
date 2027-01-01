import test from 'node:test';
import assert from 'node:assert/strict';
import {buyingReview} from '../lib/orders/buying-review';
import {emptyClientSettings,clientSettingsSchema} from '../lib/instruction-library/model';
import type {OrderLine} from '../lib/orders/store';

const marketId='epic3-denver',scope={marketId,year:2027,clientId:'epic3'};
const flight={start:'2027-03-15',end:'2027-03-21'};
const game:OrderLine={...flight,marketId,id:'a',media:'Radio',station:'KOA',program:'Colorado Rockies Games',
  days:'M-Su',quantity:6,rate:10000,amount:null,impressions:6000,notes:'',noCharge:false,format:':30'};
const note={marketId,year:null,station:'KOA',kind:'history',source:'Buyer',recorded:'2026-12-31',detail:'Reported leads'};
const group={marketId,year:2027,group:'iHeart',medium:'Radio',stations:'KOA, KRFX-FM',prior:1320000,
  minimum:null,source:'Previous order',detail:'Check terms'};
const settings=clientSettingsSchema.parse({...emptyClientSettings,intelligence:[note,{...note,year:2026},
  {...note,marketId:'other'}],packages:[group,{...group,year:2026}]});
test('Denver history and group comparisons are scoped, never treated as a contract',()=>{
  const lines=[game,{...game,id:'b',station:'KRFX-FM'},{...game,id:'c',station:'KRFX-AM'},
    {...game,id:'d',marketId:'other'},{...game,id:'e',media:'TV' as const}];
  const original=structuredClone(lines);
  const r=buyingReview({...flight,lines},scope,settings);
  assert.deepEqual(r.errors,[]);
  assert.deepEqual(r.intelligence,[note]);
  assert.equal(r.packages.length,1);
  assert.equal(r.packages[0].spend,120000);
  assert.equal(r.packages[0].difference,-1200000);
  assert.match(r.notes.join(),/event inventory/);
  assert.doesNotMatch(r.notes.join(),/daily rotation/);
  assert.match(r.notes.join(),/no confirmed minimum/);
  assert.deepEqual(lines,original);
});
test('confirmed current minimum applies only when buying from that group',()=>{
  const terms=clientSettingsSchema.parse({...settings,packages:[{...group,minimum:70000}]});
  const review=(lines:OrderLine[])=>buyingReview({...flight,lines},scope,terms);
  assert.match(review([game]).errors.join(),/\$100\.00 below/);
  assert.deepEqual(review([{...game,quantity:7}]).errors,[]);
  assert.deepEqual(review([{...game,station:'KOSI'}]).errors,[]);
});
test('buyer review reconciles media separately from fees and identifies unpriced and unknown delivery',()=>{
  const digital:OrderLine={...game,id:'d',media:'Digital',amount:100000,feeBasisPoints:1500,impressions:null};
  const r=buyingReview({...flight,lines:[game,digital]},scope,settings,175000);
  assert.deepEqual(r.totals.channels,{TV:0,Radio:60000,Digital:100000});
  assert.equal(r.totals.due,175000);
  assert.equal(r.totals.media,160000);
  assert.equal(r.totals.unknown,1);
  assert.match(r.notes.join(),/no supported delivery/);
  assert.doesNotMatch(r.notes.join(),/available budget/);
  assert.match(buyingReview({...flight,lines:[{...game,rate:null}]},scope).errors.join(),/needs a price/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {buyingReview} from '../lib/orders/buying-review';
import {marketBudget,proposalBudgetError,spendable} from '../lib/orders/buyer-options';
import {airingReview} from '../lib/orders/airing-review';
import type {OrderLine} from '../lib/orders/store';

const scope={marketId:'epic3-denver',clientId:'epic3',year:2027};
const flight={start:'2027-03-08',end:'2027-05-30'};
const week='2027-03-15';
function tv(changes:Partial<OrderLine>={}):OrderLine{
  return {...flight,marketId:scope.marketId,id:'t',station:'WDAF-FOX',program:'FOX4 News 9–10 p.m. · Mo-Fr 9:00p-10:00p',
    days:'Mo-Fr 9:00p–10:00p',media:'TV',format:':30',quantity:2,rate:27500,amount:null,
    noCharge:false,impressions:48000,notes:'',spotAssignments:{weekly:{[week]:2},dated:{}},...changes};
}
const check=(...lines:OrderLine[])=>airingReview({...flight,lines});
const clear={errors:[],notes:[]};
test('identical times in two formats still enforce spacing but two different windows need review',()=>{
  assert.deepEqual(check(tv()),clear);
  assert.match(check(tv({days:'Sa 9-10P'})).errors.join(),/1 hour/);
  assert.match(check(tv({program:'News 9-10P / 11-12P'})).notes.join(),/individual airing/);
});
test('start-only rows can reserve distinct dates without treating weekly counts as daily',()=>{
  const early=tv({days:'M-F',program:'NewsChannel 13 · M-F 5P'});
  const late=tv({days:'M-F',program:'ABC World News Tonight · M-F 5:28-6P'});
  assert.deepEqual(check(early,late),clear);
  assert.deepEqual(check(early,late,tv()),clear);
  const saturday=tv({days:'Sa',program:'Sa 5P'});
  assert.match(check(saturday).notes.join(),/end times/);
  assert.deepEqual(check(saturday).errors,[]);
  assert.match(check({...early,spotAssignments:{weekly:{},dated:{[week]:2}}}).notes.join(),/end times/);
  assert.match(check(early,tv({days:'Sa 9-10P'})).errors.join(),/1 hour/);
});
test('incomplete, split, pending and conflicting days retain buyer review',()=>{
  assert.ok(check(tv({program:'News',days:'M-F'})).notes.length);
  assert.ok(check(tv({program:'Sun 6P',days:'Su',spotAssignments:{weekly:{[week]:1},dated:{},pending:1}})).notes.length);
  assert.ok(check(tv({program:'Sun 6P',days:'Su',quantity:1,spotAssignments:{weekly:{[week]:1},dated:{}}}),
    tv({program:'Sun 6-6:30P',days:'Su',quantity:1,spotAssignments:{weekly:{[week]:1},dated:{}}})).notes.length);
});
const dates=Array.from({length:8},(_,i)=>new Date(Date.parse(week)+604800000*i).toISOString().slice(0,10));
const radio=tv({media:'Radio',station:'KRFX-FM',program:'M-F 10a-3p',days:'M-F',start:week,end:'2027-05-09',
  rate:10000,quantity:96,weeks:8,spotsPerWeek:12,impressions:508800,
  spotAssignments:{weekly:Object.fromEntries(dates.map(d=>[d,12])),dated:{}}});
const review=(line:OrderLine)=>buyingReview({...flight,lines:[line]},scope);
test('Denver offers 80 + 16 across ten weeks at unchanged cost without mutating the order',()=>{
  const before=structuredClone(radio);
  const r=review(radio);
  assert.match(r.alternatives[0],/8 weeks with 10 weeks/);
  assert.match(r.alternatives[0],/2\/day M\/Tu\/Th\/F/);
  assert.match(r.alternatives[0],/96 spots.*\$9,600\.00/);
  assert.equal(new Set(r.alternatives[0].match(/2027-\d\d-\d\d/g)).size,10);
  assert.deepEqual(radio,before);
});
test('a real pricing tier prevents the extension, fixed dates and live games stay protected',()=>{
  const limited=review({...radio,source:{kind:'broadcast',id:'z',label:'Tier',facts:[
    {label:'All quoted periods',value:JSON.stringify([{rate:{value:100}},{rate:{value:125}}])},
    {label:'Selected period start',value:week},{label:'Selected period end',value:radio.end}]}});
  assert.match(limited.alternatives[0],/16 spots.*\$1,600.00/);
  assert.doesNotMatch(limited.alternatives[0],/2027-05-10/);
  assert.deepEqual(review({...radio,program:'Colorado Rockies Games'}).alternatives,[]);
  assert.doesNotMatch(review({...radio,spotAssignments:{weekly:{},dated:{[week]:3}},quantity:3}).alternatives.join(),/weeks starting/);
  const approved=tv({station:'KKFM-FM',media:'Radio',program:'Morning drive · 6–10A',days:'M/W/F',
    quantity:7,weeks:1,spotsPerWeek:7,spotAssignments:{weekly:{[week]:7},dated:{}}});
  assert.deepEqual(review(approved).alternatives,[]);
  assert.doesNotMatch(review({...radio,program:'M-F 10A-3P / 4P-6P'}).alternatives.join(),/weeks starting/);
});
test('campaign reserves, shared markets and ambiguous ownership never create invented budgets',()=>{
  const m={marketId:scope.marketId,override:4000000,channels:{r3:400000}};
  const p={payload:{...scope,workflow:'broadcast',markets:[m]}};
  assert.equal(spendable(m),3600000);
  assert.equal(marketBudget([p],scope),3600000);
  assert.equal(marketBudget([p,p],scope),null);
  assert.equal(marketBudget([p],{...scope,year:2026}),null);
  assert.equal(spendable({...m,sharedBudgetMarketId:'other'}),null);
  assert.equal(spendable({override:4000000}),null);
});
test('both directions balance to the cent using only a verified gross estimate, never fees',()=>{
  const display=tv({media:'Digital',station:'iHeart',program:'Core Display',quantity:null,rate:null,amount:1408000,
    impressions:1224348,workbook:{weekly:'',terms:'$11.50 gross · estimated',fixedCPM:11.5,internalNotes:'',vendor:''}});
  const doc={...flight,lines:[tv(),display]};
  const orig=structuredClone(doc);
  for(const [gap,to] of [[-1200,'$14,068.00'],[400,'$14,084.00'],[3000,'$14,110.00']] as const){
    const r=buyingReview(doc,scope,undefined,1463000+gap);
    assert.equal(r.remaining,gap);
    assert.ok(r.alternatives[0].includes(to));
    assert.equal(r.totals.due,1463000);
  }
  assert.deepEqual(doc,orig);
  const fee=buyingReview({...flight,lines:[tv(),{...display,feeBasisPoints:1500}]},scope,undefined,1674201);
  assert.equal(fee.remaining,1);
  assert.doesNotMatch(fee.alternatives.join(),/change estimated/);
  assert.equal(buyingReview({...flight,lines:[tv({rate:null}),display]},scope,undefined,1463000).remaining,null);
});
test('a new or larger overage is stopped, while reductions and exact totals are allowed',()=>{
  const testGap=(due:number)=>proposalBudgetError({due:10100},{budget:10000,due});
  assert.match(testGap(10101),/\$1.01/);
  assert.match(proposalBudgetError({due:9000},{budget:10000,due:10001}),/\$0.01/);
  for(const n of [10100,10099,10000,9999])assert.equal(testGap(n),'');
  assert.equal(proposalBudgetError({due:1},{due:2,budget:null}),'');
});

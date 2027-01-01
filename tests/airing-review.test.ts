import test from 'node:test';
import assert from 'node:assert/strict';
import {airingReview} from '../lib/orders/airing-review';
import type {OrderLine} from '../lib/orders/store';

const start='2027-03-15',end='2027-03-28';
const saturday='2027-03-20';
function spot(changes:Partial<OrderLine>={}):OrderLine{
  return {id:'a',media:'TV',marketId:'epic3-boise',station:'KTVB',program:'KTVB SAT LN EARLY EDITION',
    days:'Sa 9:00p-9:30p',start,end,format:':30',rate:12500,quantity:1,amount:null,impressions:15750,
    noCharge:false,notes:'',spotAssignments:{weekly:{[start]:1},dated:{}},...changes};
}
const review=(...lines:OrderLine[])=>airingReview({start,end,lines});
const two={quantity:2,spotAssignments:{weekly:{[start]:2},dated:{}}};
test('Boise rejects a double in a lone Saturday half-hour while preserving weekday options',()=>{
  const sat=spot(two),weekday=spot({...two,program:'KTVB NEWS AT 6PM',days:'Mo-Fr 6:00p-6:30p'});
  const before=structuredClone([sat,weekday]);
  assert.match(review(sat).errors.join(),/KTVB.*2 spots.*2027-03-15.*1 hour/);
  assert.deepEqual(review(weekday).errors,[]);
  assert.deepEqual([sat,weekday],before);
  assert.equal(review({...weekday,end:start}).errors.length,1);
  assert.equal(review({...weekday,spotAssignments:{weekly:{},dated:{[start]:2}}}).errors.length,1);
});
test('actual dates share capacity with weekly bookings, including adjacent runs and affiliate labels',()=>{
  const other=spot({station:'KTVB-NBC',id:'b',program:'Late news',days:'Sat 9:30-10P',
    spotAssignments:{weekly:{},dated:{[saturday]:1}}});
  assert.equal(review(spot(),other).errors.length,1);
  assert.deepEqual(review(spot(),{...other,days:'Sa 10:00p-10:30p'}).errors,[]);
  for(const change of [{station:'KBOI'},{marketId:'epic3-denver'},{media:'Radio' as const},
    {spotAssignments:{weekly:{'2027-03-22':1},dated:{}}}])
    assert.deepEqual(review(spot(),{...other,...change}).errors,[]);
});
test('the solver can leave a weekday free and checks aggregate capacity across rows',()=>{
  const flex=spot({days:'M/Tu 9-9:30P'});
  const fixed=spot({days:'M 9-9:30P'});
  assert.deepEqual(review(flex,fixed).errors,[]);
  assert.equal(review(flex,fixed,spot({days:'Tu 9-9:30P'})).errors.length,1);
  const mixed=spot({quantity:2,spotAssignments:{weekly:{[start]:1},dated:{[saturday]:1}}});
  assert.equal(review(mixed).errors.length,1);
});
test('legacy weekly counts use Monday anchors with skipped and non-overlapping priced weeks',()=>{
  const legacy=spot({spotAssignments:undefined,workbook:{weekly:'1 0',terms:'',internalNotes:'',fixedCPM:null,vendor:''}});
  const next=spot({rate:20000,start:'2027-03-22',spotAssignments:{weekly:{'2027-03-22':1},dated:{}}});
  assert.deepEqual(review(legacy,next).errors,[]);
  assert.equal(review(legacy,spot()).errors.length,1);
  assert.equal(review({...legacy,quantity:2,workbook:{...legacy.workbook!,weekly:'0 2'}}).errors.length,1);
  assert.equal(review({...legacy,workbook:undefined,weeks:2,spotsPerWeek:2,quantity:4}).errors.length,2);
});
test('radio permits the approved seven across M/W/F, but checks exact dated quantities',()=>{
  const kkfm=spot({marketId:'epic3-colorado-springs',station:'KKFM-FM',media:'Radio',days:'M/W/F',program:'Morning drive · 6–10A',
    quantity:7,spotAssignments:{weekly:{[start]:7},dated:{}}});
  assert.deepEqual(review(kkfm),{errors:[],notes:[]});
  assert.equal(review({...kkfm,spotAssignments:{weekly:{},dated:{[start]:7}}}).errors.length,1);
  assert.equal(review({...kkfm,days:'M 6–7A',spotsPerDay:2,...two}).errors.length,1);
});
test('no speculative rejection for unknown times, pending inventory, split packages or live games',()=>{
  const pending=spot({quantity:2,spotAssignments:{weekly:{[start]:1},dated:{},pending:1}});
  assert.ok(review(pending).notes.length);
  assert.deepEqual(review(pending).errors,[]);
  assert.deepEqual(review(spot({...two,days:'Sa 9P'}),spot({...two,days:'Sa 9-9:30P / 10-10:30P'})).errors,[]);
  assert.deepEqual(review(spot({...two,media:'Radio',station:'KOA',program:'Colorado Rockies Games',marketId:'epic3-denver'})),
    {errors:[],notes:[]});
});
test('the approved Mid weekday rotation controls capacity even on broader weekday offers',()=>{
  const midday=spot({marketId:'epic3-colorado-springs',station:'KKFM-FM',media:'Radio',
    program:'M-F 10A–12P',days:'M/Tu/Th',quantity:8,weeks:1,spotAssignments:{weekly:{[start]:8},dated:{}},
    workbook:{weekly:'8',terms:'',vendor:'',fixedCPM:null,internalNotes:'Offer M-F 10a-12p'}});
  assert.deepEqual(review(midday).errors,[]);
  const extra=spot({id:'b',marketId:midday.marketId,station:midday.station,media:'Radio',program:'10A–12P',days:'F'});
  assert.equal(review(midday,extra).errors.length,1);
  assert.deepEqual(review(midday,{...extra,days:'W'}).errors,[]);
});
test('an unassigned partial flight is limited by real Saturdays without assuming which weeks air',()=>{
  const sparse=spot({spotAssignments:undefined,quantity:2});
  assert.deepEqual(review(sparse).errors,[]);
  assert.equal(review({...sparse,quantity:3}).errors.length,1);
});

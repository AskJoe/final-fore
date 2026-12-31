import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanOrderDocument,type OrderLine} from '../lib/orders/store';
import {calculatedOrderCpm,spreadsheetScheduleChanges,withBroadcastDelivery,replaceResearchLine} from '../lib/orders/metrics';
import {projectBroadcastSchedule} from '../lib/orders/spot-assignments';
import {recount} from '../lib/orders/broadcast-delivery';

const line:OrderLine={id:'26',media:'Radio',marketId:'epic3-colorado-springs',station:'KVOR-AM News Talk',
  program:'M-F 6-9A',days:'M-F',start:'2027-03-15',end:'2027-05-02',format:'',rate:1800,quantity:53,
  amount:null,impressions:null,audience:null,noCharge:false,notes:'',calculatedCpm:null,
  workbook:{weekly:'8 8 8 8 8 8 5',terms:'',vendor:'',referenceCPM:'$20.77',fixedCPM:null,
    internalNotes:'Nielsen · Mar 2026 · A35-64 · Equal rotation · 6a 500, 7a 1,000, 8a 1,100.\nOffer M-F 6a-10a',
    approved:{placement:'KVOR-AM News Talk · M-F 6-9A',amount:63000,spots:35,impressions:63000,impsLabel:'63,000',schedule:'',weekly:''}}};

test('KVOR recovers only the matched daypart from the saved book without writing the issue',()=>{
  const before=structuredClone(line);
  const projected=withBroadcastDelivery(line);
  assert.equal(projected.impressions,45933);
  assert.equal(projected.calculatedCpm,2077);
  assert.equal(projected.quantity!*projected.rate!,95400);
  assert.deepEqual(line,before);
  for(const patch of [{days:'Sa'},{program:'M-F 6-10A'},{station:'Other'},{start:'2028-03-15'},
    {workbook:{...line.workbook!,referenceCPM:'$10.00'}},
    {workbook:{...line.workbook!,internalNotes:line.workbook!.internalNotes.replace('7a','9a')}}]){
    assert.equal(withBroadcastDelivery({...line,...patch}).impressions,null);
  }
  assert.equal(withBroadcastDelivery({...line,impressions:12345}).impressions,12345);
  const edit=projectBroadcastSchedule(projected,line,{dated:{},weekly:{'2027-03-15':56}});
  assert.equal(edit.line?.impressions,48533);
  assert.equal(edit.line?.calculatedCpm,2077);
});

test('radio and TV preserve fractional delivery over repeated edits, clear, save and reload',()=>{
  for(const media of ['TV','Radio'] as const){
    const original={...line,workbook:undefined,media,quantity:30,impressions:130000};
    let current:OrderLine=original;
    for(const quantity of [1,0,null,37,30]){
      const next={...current,...spreadsheetScheduleChanges(current,{quantity})};
      current=cleanOrderDocument({lines:[next]},{marketIds:[line.marketId],workflow:'broadcast'}).lines[0];
      assert.equal(current.impressions,quantity==null?null:Math.round(130000*quantity/30));
      if(quantity)assert.equal(current.calculatedCpm,415);
    }
    assert.equal(replaceResearchLine({...original,quantity:15},original).impressions,65000);
    assert.equal(spreadsheetScheduleChanges(original,{weeks:5,spotsPerWeek:3}).impressions,65000);
    const manual={...current,...spreadsheetScheduleChanges(current,{impressions:90000})};
    assert.equal(recount(manual,60).impressions,180000);
    const corrected={...current,...spreadsheetScheduleChanges(current,{audience:2000})};
    assert.equal(recount(corrected,60).impressions,120000);
  }
});

test('no audience evidence stays unknown and digital delivery stays fixed',()=>{
  const unknown={...line,workbook:undefined};
  assert.equal(recount(unknown,31).impressions,null);
  assert.equal(calculatedOrderCpm(unknown),null);
  assert.equal(recount({...line,media:'Digital',impressions:80000},31).impressions,80000);
  assert.equal(recount({...line,audience:500},31).impressions,15500);
});

test('rounded per-spot audience never overrides the precise booked total',()=>{
  const booked={...line,workbook:undefined,quantity:35,impressions:198300,audience:5666};
  const changed={...booked,...recount(booked,38),quantity:38};
  assert.equal(changed.impressions,215297);
  assert.equal(recount(changed,35).impressions,198300);
});

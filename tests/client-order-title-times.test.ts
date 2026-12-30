import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clientBroadcast} from '../lib/orders/client-broadcast';
import {placementLabel} from '../lib/orders/placement-label';
import {orderPdfMarkup,type PrintOrder} from '../lib/orders/print-markup';

const doc:PrintOrder={clientName:'Topco',number:'',date:'',buyer:'',buyerEmail:'',terms:'',
  start:'2027-02-22',end:'2027-05-16',vendor:'',rep:'',billing:'',notes:'',lines:[]};
const tv={id:'tv',marketId:'epic3-austin',station:'KXAN-NBC',media:'TV' as const,
  program:'M-F 6P News',days:'M-F',format:':30',start:'2027-03-08',end:'2027-04-11',
  quantity:3,rate:75000,amount:null,impressions:81210,noCharge:false,notes:'',
  workbook:{weekly:'1 0 1 0 1',vendor:'',terms:'',internalNotes:'',fixedCPM:null}};
const print=(line:PrintOrder['lines'][number])=>orderPdfMarkup({...doc,lines:[line]},'',{},true,true);

test('internal review annotations stay off the client preview and PDF',()=>{
  const internal=placementLabel(tv,2027);
  assert.match(internal,/Title unverified/);
  for(const program of [tv.program,internal]){
    const line={...tv,program};
    const result=clientBroadcast(line,doc);
    assert.equal(result.title,'KXAN News');
    assert.equal(result.detail,'M-F 6P · Weeks 3, 5, 7');
    const html=print(line);
    assert.doesNotMatch(html,/unverified/i);
    assert.match(html,/\$2,250\.00/);
    assert.match(html,/81,210/);
  }
});

test('radio dayparts spanning noon display both ends and preserve the purchased run days',()=>{
  for(const [station,days,program,time] of [
    ['KOMA-FM Classic Hits','M/Tu/Th/F','M-F 11 a.m.–1 p.m.','Midday · 11A–1P'],
    ['KTST-FM New Country','M/W/F','M-F 10 a.m.–3 p.m.','Midday · 10A–3P'],
    ['KOMA-FM Classic Hits','M/Tu/Th/F','M-F 8–10 a.m.','Morning drive · 8–10A'],
  ]){
    const line={...tv,media:'Radio',marketId:'epic3-oklahoma-city',station,days,program};
    const before=structuredClone(line);
    const result=clientBroadcast(line,doc);
    assert.equal(result.title,time);
    assert.equal(result.run,days);
    assert.ok(print(line).includes(time));
    assert.deepEqual(line,before);
  }
});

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

test('approved Austin program names and supplied times are display-only for screen and print',()=>{
  for(const [station,days,program,title,detail] of [
    ['KXAN-NBC','M-F','M-F 6P News','KXAN News 6 PM','M-F 6–6:30P'],
    ['KXAN-NBC','Sa','SA 6P News','KXAN News 6 PM Saturday','Sat 6–6:30P'],
    ['KXAN-NBC','Sa','SA 10P News','KXAN News 10 PM Saturday','Sat 10–10:30P'],
    ['KVUE-ABC','Su','SU 5:30P News','KVUE News at 5:30 PM Sun','Sun 5:30–6P'],
    ['KXAN-NBC','Su','SU 5P News','KXAN News 5 PM Sunday','Sun 5–5:30P'],
    ['KVUE-ABC','M-F','M-F 6P News','KVUE News at 6 PM','M-F 6–6:30P'],
    ['KVUE-ABC','Sa','SA 6P News','KVUE News at 6 PM Sat','Sat 6–6:30P'],
    ['KLBJ-AM News/Talk','Tu/Th','11a–1p','Midday · 11A–1P','2/day Tu/Th'],
    ['KBPA-FM Adult Hits','M/W/F','1p–3p','Afternoon · 1–3P','2/day M/W/F'],
  ]){
    const radio=station.includes(' '),frequency=days==='Tu/Th'?4:6;
    const line={...tv,station,days,program,...(radio?{media:'Radio',spotsPerDay:2,quantity:frequency,workbook:{...tv.workbook,weekly:String(frequency)}}:{})};
    const order={...doc,number:'27-9F4B47E3-V2',lines:[line]},before=structuredClone(order);
    const row=clientBroadcast(line,order);
    assert.equal(row.title,title);
    if(radio)assert.equal(row.detail,detail);
    else assert.ok(row.detail.startsWith(detail),row.detail);
    for(const draft of [false,true]){
      const html=orderPdfMarkup(order,'',{},draft,true);
      assert.ok(html.includes(title)&&html.includes(detail)&&html.includes(order.number));
      assert.doesNotMatch(html,/unverified|review required/i);
    }
    assert.deepEqual(order,before);
  }
});

test('station-specific durations preserve explicit ranges, custom titles and unmatched orders',()=>{
  const view=(changes:Partial<PrintOrder['lines'][number]>)=>clientBroadcast({...tv,...changes},doc);
  assert.equal(view({marketId:'epic3-davenport',station:'KWQC-NBC',program:'KWQC News · M-F 10P'}).detail,'M-F 10–10:35P · Weeks 3, 5, 7');
  assert.equal(view({marketId:'epic3-colorado-springs',station:'KKTV-CBS',program:'11 News · SA 10P',days:'SA'}).detail,'Sat 10–10:37P · Weeks 3, 5, 7');
  assert.match(view({program:'KXAN News · M-F 6–7P'}).detail,/6–7P/);
  assert.equal(view({program:'Local Special · M-F 6P'}).title,'Local Special');
  assert.equal(view({marketId:'epic3-madison'}).detail,'M-F 6P · Weeks 3, 5, 7');
  assert.equal(view({media:'Radio',marketId:'epic3-hill-lexington-ky',station:'WKQQ-FM',days:'Mon–Thu',program:'10 a.m.–3 p.m.'}).title,'Midday · 10A–3P');
});

test('internal review annotations stay off the client preview and PDF',()=>{
  const internal=placementLabel(tv,2027);
  assert.match(internal,/Title unverified/);
  for(const program of [tv.program,internal]){
    const line={...tv,program};
    const result=clientBroadcast(line,doc);
    assert.equal(result.title,'KXAN News 6 PM');
    assert.equal(result.detail,'M-F 6–6:30P · Weeks 3, 5, 7');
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

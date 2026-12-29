import {test} from 'node:test';
import assert from 'node:assert/strict';
import orderTemplate from '../epic3/order-template.json';
import {clientBroadcast} from '../lib/orders/client-broadcast';
import {orderPdfMarkup,type PrintOrder} from '../lib/orders/print-markup';

type Line=PrintOrder['lines'][number];
const marketId='epic3-iowa-city-cedar-rapids';
const flight={start:'2027-03-08',end:'2027-05-30'};
const order:PrintOrder={...flight,clientName:'Topco',number:'',date:'',buyer:'',buyerEmail:'',terms:'',
  vendor:'',rep:'',billing:'',notes:'',lines:[]};
function broadcast(weekly:string,changes:Partial<Line>={}):Line{
  const quantity=weekly.split(' ').reduce((n,s)=>n+Number(s),0);
  return {...flight,media:'TV',id:'a',marketId,station:'KCRG',program:'KCRG SUN AM NEWS @8AM',
    days:'Sun 8:00a-9:00a',noCharge:false,notes:'',format:':30',rate:18500,amount:null,quantity,
    impressions:quantity*15800,workbook:{weekly,vendor:'',fixedCPM:null,internalNotes:'',terms:''},...changes};
}
test('one per active week, a skipped weekend and both morning airtimes',()=>{
  for(const [day,run,skip] of [['Sat','Sa','29'],['Sun','Su','30']]){
    const row=clientBroadcast(broadcast('1 1 1 1 1 1 1 1 1 1 1 0',{
      days:day+' 8:00a-9:00a',program:'KCRG '+day.toUpperCase()+' AM NEWS @8AM'}),order);
    assert.equal(row.station,'KCRG-ABC');
    assert.equal(row.detail,day+' 8–9A · Skip May '+skip);
    assert.equal(row.run,run);
    assert.equal(row.weeks,11);
    assert.equal(row.frequency,'1');
  }
});
test('gapped TV weeks use the campaign anchor and the last scheduled week',()=>{
  const row=clientBroadcast(broadcast('1 0 1 1 0 1 1 1 0 1 1 0',{
    days:'Sun 5:30p-6:00p',program:'KCRG TV9 NEWS AT 530'}),order);
  assert.equal(row.detail,'Sun 5:30–6P · Weeks 1, 3, 4, 6, 7, 8, 10, 11');
  assert.equal(row.title,'KCRG TV9 News at 5:30 PM');
  assert.equal(row.end,'2027-05-23');
  assert.equal(row.weeks,8);
  const late=clientBroadcast(broadcast('1 0 1 0 1',{start:'2027-03-22',days:'Mo-Fr 6p-6:30p',program:'Evening News'}),order);
  assert.equal(late.detail,'M-F 6–6:30P · Weeks 3, 5, 7');
  assert.equal(late.run,'M-F');
});
test('Austin weekday and weekend rotations and true variable quantities stay distinct',()=>{
  const item=(counts:string)=>clientBroadcast(broadcast(counts,{days:'Sat 10p-10:30p',program:'News'}),order);
  assert.equal(item('1 0 1 0 1 0 1').detail,'Sat 10–10:30P · Weeks 1, 3, 5, 7');
  assert.equal(item('2 1 2').frequency,'1 or 2');
  assert.equal(item('2 1 2').detail,'Sat 10–10:30P · Weekly 2 / 1 / 2');
  assert.equal(item('1 1 1 1').detail,'Sat 10–10:30P');
  assert.equal(item('0 0 1 1 1 0 0').start,'2027-03-22');
  assert.equal(item('0 0 1 1 1 0 0').end,'2027-04-11');
  assert.equal(item('2 0 2 1 0 1').detail,'Sat 10–10:30P · 1 in weeks 4, 6 · 2 in weeks 1, 3');
});
test('radio uses documented daily rotations and keeps the genre and cross-noon time',()=>{
  const line=broadcast('4 4 4 4 4',{media:'Radio',station:'KLBJ-AM News/Talk',program:'Midday · 11A–1P',
    days:'Tu/Th',spotsPerDay:2});
  const row=clientBroadcast(line,order);
  assert.equal(row.title,'Midday · 11A–1P');
  assert.equal(row.detail,'2 each Tue and Thu · every week');
  assert.equal(row.genre,'News/Talk');
  assert.equal(clientBroadcast({...line,spotsPerDay:null},order).detail,'Tu/Th');
});
test('pending and inconsistent assignments never turn into invented air dates',()=>{
  const line=broadcast('1 0 1',{quantity:3,spotAssignments:{dated:{},weekly:{'2027-03-08':1,'2027-03-22':1},pending:1}});
  assert.match(clientBroadcast(line,order).detail,/1 pending/);
  assert.equal(clientBroadcast({...line,spotAssignments:undefined},order).detail,'Sun 8–9A');
});
test('draft and final group consecutive stations only, preserve data, escape titles, and hide empty sections',()=>{
  const a=broadcast('1 0 1'),b={...a,id:'b',station:'OTHER',program:'<script>Example</script>'};
  const doc={...order,lines:[a,{...a,id:'c'},b,{...a,id:'d'}]};
  const original=structuredClone(doc);
  for(const draft of [true,false]){
    const html=orderPdfMarkup(doc,'',{[marketId]:'Iowa City / Cedar Rapids'},draft,true);
    assert.equal(html.match(/KCRG-ABC/g)?.length,2);
    assert.doesNotMatch(html,/Var\.|Weekly 1 \/|Broadcast Radio|Digital buys|<script>/);
    assert.match(html,/\$1,480\.00/);
    assert.equal(html.includes('Draft for client review'),draft);
    assert.ok(html.includes('<p class="legal">'+orderTemplate.acceptance+'</p>'));
  }
  assert.deepEqual(doc,original);
});

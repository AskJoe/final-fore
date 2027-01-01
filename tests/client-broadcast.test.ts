import {test} from 'node:test';
import assert from 'node:assert/strict';
import orderTemplate from '../epic3/order-template.json';
import {clientBroadcast} from '../lib/orders/client-broadcast';
import {savedRadioSplit} from '../lib/orders/client-radio';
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
test('client TV previews and PDFs group interleaved stations without reordering the saved buy',()=>{
  const springfield={marketId:'epic3-springfield-ozarks',station:'KYTV-NBC'};
  const lines=[
    broadcast('1',{...springfield,id:'morning',program:'SATURDAY TODAY',days:'Sat 8a-9a',rate:22500}),
    broadcast('1',{...springfield,id:'sunday',station:'KOLR-CBS',program:'OZARK FIRST NEWS',days:'Sun 10p-10:30p',rate:12500}),
    broadcast('1',{...springfield,id:'evening',program:'KY3 NEWS',days:'Sat 6p-6:30p',rate:34500}),
  ];
  const doc={...order,lines},before=structuredClone(doc);
  for(const draft of [true,false]){
    const html=orderPdfMarkup(doc,'',{},draft,true);
    assert.equal(html.match(/>KYTV-NBC</g)?.length,1);
    assert.equal(html.match(/>KOLR-CBS</g)?.length,1);
    assert.deepEqual(Array.from(html.matchAll(/data-source-index="(\d+)"/g),m=>lines[Number(m[1])].id),['evening','sunday']);
    assert.match(html,/>KYTV-NBC<.*?\$225\.00.*?\$345\.00.*?>KOLR-CBS<.*?\$125\.00.*?TV TOTAL.*?\$695\.00/s);
    assert.deepEqual(doc,before);
  }
});
test('KOA Rockies games keep their weekly flight without inventing daily placements',()=>{
  const game=broadcast('0 0 0 6 6 0 6 6 0 6 6 0',{marketId:'epic3-denver',media:'Radio',
    station:'KOA News Talk',program:'Colorado Rockies Games',days:'M-SU',weeks:6,
    rate:10000,amount:360000,impressions:36000});
  for(const line of [game,{...game,radioSplit:savedRadioSplit(game)}]){
    const doc={...order,lines:[line]},before=structuredClone(doc);
    const row=clientBroadcast(line,doc);
    assert.equal(row.title,'Colorado Rockies Games');
    assert.equal(row.genre,'News/Talk');
    assert.equal(row.daily,'');
    assert.equal(row.detail,'Weeks 4, 5, 7, 8, 10, 11');
    assert.deepEqual([row.run,row.frequency,row.weeks,row.start,row.end],['M-Su','6',6,'2027-03-29','2027-05-23']);
    for(const draft of [false,true]){
      const html=orderPdfMarkup(doc,'',{},draft,true);
      assert.ok(html.includes('<strong>KOA</strong><br><small>News/Talk</small>'));
      assert.match(html,/Colorado Rockies Games<\/strong><br><small>Weeks 4, 5, 7, 8, 10, 11<\/small>/);
      assert.doesNotMatch(html,/\/day/);
      assert.match(html,/\$100\.00.*M-Su.*>36<.*\$3,600\.00/);
    }
    assert.deepEqual(doc,before);
  }
  assert.equal(clientBroadcast({...game,program:'Morning drive · 6–10A'},order).daily,'1/day on 6 of M/Tu/W/Th/F/Sa/Su');
});
test('Denver KRFX shortens its client genre without editing the submitted format or other stations',()=>{
  const source={kind:'broadcast' as const,id:'row',label:'Radio',facts:[{label:'Genre',value:'Rock - Classic Rock 70s core'}]};
  const line=broadcast('6 6',{marketId:'epic3-denver',media:'Radio',station:'KRFX-FM',
    program:'M-F 10a-3p',days:'M-F',weeks:2,source});
  const doc={...order,lines:[line]},before=structuredClone(doc);
  assert.equal(clientBroadcast(line,doc).genre,'Rock - Classic Rock');
  for(const draft of [false,true]){
    const html=orderPdfMarkup(doc,'',{},draft,true);
    assert.ok(html.includes('<strong>KRFX-FM</strong><br><small>Rock - Classic Rock</small>'));
    assert.doesNotMatch(html,/70s core/);
  }
  assert.deepEqual(doc,before);
  assert.equal(clientBroadcast({...line,station:'KXYZ-FM'},doc).genre,source.facts[0].value);
});
test('a fixed TV package keeps all shows aligned with their own prices in one order row',()=>{
  const a='GREAT DAY 7-9A · M-F/7a-9a',b='GREAT DAY 9-10A · M-F/9a-10a',c="10 O'CLOCK NEWS HOUR · M-Su/10p-11p";
  const line=broadcast('22 21 21 22 21 21',{marketId:'epic3-hill-fresno-ca',station:'KMPH',days:'By program',
    program:[c,a,b].join('\n'),amount:1200000,rate:null,impressions:895680});
  const schedule=[a+' · $90.00 per spot · 60 spots · by week 10, 10, 10, 10, 10, 10',
    b+' · $75.00 per spot · 56 spots · by week 10, 9, 9, 10, 9, 9',
    c+' · $200.00 per spot · 12 spots · by week 2, 2, 2, 2, 2, 2'].join('\n');
  line.workbook!.approved={schedule,amount:1200000,spots:128,impressions:895680,impsLabel:'',placement:'',weekly:line.workbook!.weekly};
  const doc={...order,lines:[line]},original=structuredClone(doc);
  for(const draft of [false,true]){
    const html=orderPdfMarkup(doc,'',{},draft,true);
    const rows=[...html.matchAll(/<tr class="package">(.*?)<\/tr>/g)];
    assert.equal(rows.length,1);
    const cells=rows[0][1].split('</td>');
    assert.equal(cells.length-1,12);
    assert.match(cells[1],/Great Day 7-9A.*M-F 7–9A.*Great Day 9-10A.*M-F 9–10A.*10 O'Clock News Hour.*M-Su 10–11P/);
    assert.equal(cells[1].match(/21 in weeks/g)?.length,1);
    assert.match(cells[2],/60 × \$90\.00.*56 × \$75\.00.*12 × \$200\.00/);
    assert.match(cells[3],/>M-F<.*>M-F<.*>M-Su</);
    assert.equal(cells[7],'<td>128');
    assert.equal(cells[10],'<td>$12,000.00');
    assert.equal(cells[11],'<td>895,680');
  }
  assert.deepEqual(doc,original);
  const changed=orderPdfMarkup({...doc,lines:[{...line,amount:1200100}]},'',{},false,true);
  assert.doesNotMatch(changed,/class="package"|60 × \$90/);
});
test('a TV package uses the saved title and preserves numbered call letters',()=>{
  const a='KSEE24 NEWS AT 6P · Mo-Fr 6:00p-6:30p',b='NBC Nightly News · Mo-Fr 5:30p-6:00p';
  const line=broadcast('2',{marketId:'epic3-hill-fresno-ca',station:'KSEE',days:'By program',program:a+'\n'+b,amount:19000,rate:null});
  const schedule=a+' · $65.00 per spot · 1 spot · by week 1\n'+b.replace('Nightly','NIGHLTY')+' · $125.00 per spot · 1 spot · by week 1';
  line.workbook!.approved={schedule,amount:19000,spots:2,impressions:null,impsLabel:'',placement:'',weekly:'2'};
  const html=orderPdfMarkup({...order,lines:[line]},'',{},false,true);
  assert.match(html,/KSEE24 News at 6 PM.*M-F 6–6:30P.*NBC Nightly News.*M-F 5:30–6P/);
  assert.doesNotMatch(html,/NIGHLTY/);
});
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
  assert.equal(row.detail,'2/day Tu/Th');
  assert.equal(row.genre,'News/Talk');
  assert.equal(clientBroadcast({...line,spotsPerDay:null},order).detail,'Tu/Th');
});
test('radio daily labels use short day names and preserve the scheduled week exceptions',()=>{
  const line=broadcast('6 0 6',{media:'Radio',station:'KABC-FM',program:'Morning drive · 6–10A',
    days:'Mon/Wed/Fri',spotsPerDay:2,weeks:2,spotsPerWeek:6});
  assert.equal(clientBroadcast(line,order).detail,'2/day M/W/F · Weeks 1, 3');
  for(const client of [true,false]){
    for(const draft of [true,false]){
      const html=orderPdfMarkup({...order,lines:[line]},'',{},draft,client);
      assert.ok(html.includes('2/day M/W/F'));
      assert.doesNotMatch(html,/2 each Mon|every week/);
    }
  }
  assert.equal(clientBroadcast({...line,days:'Sa/Su',spotsPerDay:3},order).detail,'3/day Sa/Su · Weeks 1, 3');
  const stationOrder=orderPdfMarkup({...order,lines:[{...line,days:'M/W/F 6-10A'}]},'',{},false,false);
  assert.ok(stationOrder.includes('2/day M/W/F · M/W/F 6-10A'));
  assert.doesNotMatch(clientBroadcast({...line,spotsPerDay:1},order).detail,/\/day/);
});
test('fixed radio schedules use the South examples while preserving specific assignments',()=>{
  const line=broadcast('7 7 7',{media:'Radio',station:'KDRB-FM',marketId:'epic3-des-moines',
    program:'Morning drive 6a-10a',days:'M-F',weeks:3,spotsPerWeek:7});
  const before=structuredClone(line);
  const label='2/day M/F, 1/day Tu/W/Th';
  assert.equal(clientBroadcast(line,order).detail,label);
  for(const draft of [true,false]){
    const html=orderPdfMarkup({...order,lines:[line]},'',{},draft,true);
    assert.ok(html.includes('<small>'+label+'</small>'));
  }
  assert.deepEqual(line,before);
  const explicit={...line,notes:'2 each Tue and Thu and 1 each Mon, Wed and Fri.'};
  assert.equal(clientBroadcast(explicit,order).detail,'2/day Tu/Th, 1/day M/W/F');
  assert.equal(clientBroadcast({...line,days:'M/W/F'},order).detail,'2–3/day M/W/F');
  for(const change of [{pendingSpots:1},{spotsPerWeek:8},{notes:'Confirm 2 each Mon and Fri.'},
    {spotAssignments:{dated:{'2027-03-08':3},weekly:{}}},{workbook:{...line.workbook!,weekly:'6 7 8'}}]){
    const saved={...line,...change};
    const preview={...saved,radioSplit:savedRadioSplit(saved)??null,notes:'',spotAssignments:undefined};
    assert.doesNotMatch(clientBroadcast(saved,order).detail,/\/day/);
    assert.doesNotMatch(clientBroadcast(preview,order).detail,/\/day/);
  }
  for(const [days,n,daily] of [['M/W/F',6,'2/day M/W/F'],['M/T/TH/F',8,'2/day M/Tu/Th/F'],
    ['M-F',5,'1/day M/Tu/W/Th/F'],['Tu/Th',4,'2/day Tu/Th']] as const){
    const row={...line,days,quantity:n*3,spotsPerWeek:n,workbook:{...line.workbook!,weekly:[n,n,n].join(' ')}};
    assert.equal(clientBroadcast(row,order).detail,daily);
  }
});
test('pending and inconsistent assignments never turn into invented air dates',()=>{
  const line=broadcast('1 0 1',{quantity:3,spotAssignments:{dated:{},weekly:{'2027-03-08':1,'2027-03-22':1},pending:1}});
  assert.match(clientBroadcast(line,order).detail,/1 pending/);
  assert.equal(clientBroadcast({...line,spotAssignments:undefined},order).detail,'Sun 8–9A');
});

test('radio client sheet and both PDF modes show the documented split, never private notes',()=>{
  for(const [days,n,slot,instruction,title,daily] of [
    ['M/W/F','6','Morning drive 6a-10a','2 each Mon, Wed and Fri at the iHeart approved $25','Morning drive · 6–10A','2/day M/W/F'],
    ['M-F','7','Midday 10a-3p','2 each Mon and Fri and 1 each Tue, Wed and Thu at $20','Midday · 10A–3P','2/day M/F, 1/day Tu/W/Th'],
  ]){
    const line=broadcast(Array(8).fill(n).join(' '),{media:'Radio',station:'KKIX-FM',marketId:'epic3-arkansas-nwa',
      program:'Country · '+slot,days,spotsPerDay:null});
    line.workbook!.internalNotes=instruction+'. Nielsen private. Keep at least one hour between KKIX spots. Confirm rates.';
    const original=structuredClone(line);
    const browser={...line,radioSplit:savedRadioSplit(line),workbook:{...line.workbook!,internalNotes:''}};
    const row=clientBroadcast(browser,order);
    assert.deepEqual(row,clientBroadcast(line,order));
    assert.equal(row.genre,'Country');
    assert.equal(row.title,title);
    assert.equal(row.detail,daily);
    assert.equal(row.frequency,n);
    for(const draft of [true,false]){
      const html=orderPdfMarkup({...order,number:'27-example-V2',lines:[line]},'',{},draft,true);
      assert.match(html,/<strong>KKIX-FM<\/strong><br><small>Country<\/small>/);
      assert.ok(html.includes('<small>'+daily+'</small>'));
      assert.equal(html.split(orderTemplate.stationNote).length-1,1);
      assert.doesNotMatch(html,/≥/);
      assert.doesNotMatch(html,/Country ·|iHeart|Nielsen|private|Confirm rates/);
    }
    assert.deepEqual(line,original);
  }
});

test('each broadcast section ends with a single display-only comment even without station notes',()=>{
  const radio=broadcast('4 4',{media:'Radio',marketId:'epic3-austin',station:'KLBJ-AM',program:'Midday',days:'Tu/Th',spotsPerDay:2});
  const tv=broadcast('1 1',{id:'tv',marketId:'epic3-austin',station:'KXAN-NBC'});
  const digital={...tv,id:'digital',media:'Digital',program:'Display'};
  assert.equal(orderTemplate.stationNote,'All ads must have 1 hour separation.');
  for(const lines of [[radio,{...radio,id:'second'}],[tv],[radio,tv,digital],[digital]]){
    const doc={...order,number:'27-9F4B47E3-V2',lines},original=structuredClone(doc);
    const count=Number(lines.includes(radio))+Number(lines.includes(tv));
    for(const draft of [true,false]){
      const html=orderPdfMarkup(doc,'',{},draft,true);
      assert.equal(html.split(orderTemplate.stationNote).length-1,count);
      assert.equal(html.match(/<em>COMMENTS:<\/em><\/td><td colspan="10">All ads must have 1 hour separation\.<\/td><\/tr><tr class="subtotal">/g)?.length??0,count);
      assert.doesNotMatch(html,/≥/);
      const vendor=orderPdfMarkup(doc,'',{},draft,false);
      assert.equal(vendor.split(orderTemplate.stationNote).length-1,count?1:0);
    }
    assert.deepEqual(doc,original);
  }
});

test('written counts work for active weeks without inferring buys from arithmetic or ratings',()=>{
  const line=broadcast('8 8 8 8 8 8 8',{media:'Radio',station:'KOMA-FM Classic Hits',days:'M/Tu/Th/F',
    program:'M-F 11 a.m.–1 p.m.',notes:'Model 28 spots in each hour. Two each Mon/Tue/Thu/Fri for seven active weeks.'});
  assert.equal(clientBroadcast(line,order).detail,'2/day M/Tu/Th/F');
  const mwf=broadcast('6 6 6 6 6 6 6',{...line,days:'M/W/F',quantity:42,workbook:{...line.workbook!,weekly:'6 6 6 6 6 6 6'},
    notes:'Buyer notes.\n42 spots over seven active weeks, two each Mon/Wed/Fri. Nielsen hourly rotation.'});
  assert.equal(clientBroadcast(mwf,order).detail,'2/day M/W/F');
  for(const change of [{days:'M/Tu/F'},{pendingSpots:1},{quantity:40,spotsPerWeek:6},{notes:'Equal rotation.'},
    {notes:'Confirm 2 each Mon, Wed and Fri.'},{notes:'2 each Mon, Wed and Fri at $25 if approved.'},
    {notes:'2 each Mon, Mon and Fri.'},{notes:'1 each Mon, Wed and Fri.'},
    {workbook:{...mwf.workbook!,weekly:'5 7 6 6 6 6 6'}},{notes:'2 each Mon, Wed and Fri. 3 each Mon, Wed and Fri.'}]){
    assert.doesNotMatch(clientBroadcast({...mwf,...change},order).detail,/\/day/);
  }
});

test('legacy formats stay market and year specific, retaining every bundled time',()=>{
  const item=broadcast('6 6',{media:'Radio',marketId:'epic3-hill-cincinnati',station:'WGRR-FM',days:'Mon/Wed/Fri',program:'6–10 a.m.'});
  assert.equal(clientBroadcast(item,order).genre,'Classic Hits');
  assert.equal(clientBroadcast({...item,start:'2028-03-01'},order).genre,'');
  assert.equal(clientBroadcast({...item,marketId:'different'},order).genre,'');
  assert.equal(clientBroadcast({...item,station:'WGRR-FM Updated'},order).genre,'Updated');
  const wsjy=clientBroadcast({...item,marketId:'epic3-madison',days:'By program',program:'',
    station:'WSJY M–F 6–10 a.m.\nWSJY M–F 10 a.m.–3 p.m.\nWSJY M–F 3–7 p.m.'},order);
  assert.equal(wsjy.genre,'Adult Contemporary');
  assert.equal(wsjy.title,'6–10 a.m. / 10 a.m.–3 p.m. / 3–7 p.m.');
  assert.equal(wsjy.run,'M-F');
  const wls=clientBroadcast({...item,marketId:'epic3-chicagoland',station:'WLS-FM',days:'By program',
    program:'M-F 6a-10a\nWLS-FM · M-F 3p-7p'},order);
  assert.equal(wls.genre,'Classic Hits');
  assert.equal(wls.title,'6a-10a / 3p-7p');
});
test('draft and final group each TV station once, preserve data, escape titles, and hide empty sections',()=>{
  const a=broadcast('1 0 1'),b={...a,id:'b',station:'OTHER',program:'<script>Example</script>'};
  const doc={...order,lines:[a,{...a,id:'c'},b,{...a,id:'d'}]};
  const original=structuredClone(doc);
  for(const draft of [true,false]){
    const html=orderPdfMarkup(doc,'',{[marketId]:'Iowa City / Cedar Rapids'},draft,true);
    assert.equal(html.match(/KCRG-ABC/g)?.length,1);
    assert.doesNotMatch(html,/Var\.|Weekly 1 \/|Broadcast Radio|Digital buys|<script>/);
    assert.match(html,/\$1,480\.00/);
    assert.doesNotMatch(html,/Draft for client review/);
    assert.ok(html.includes(draft?'<b>REVIEW DATE</b>':'<b>ORDER DATE</b>'));
    assert.ok(html.includes('<p class="legal">'+orderTemplate.acceptance+'</p>'));
  }
  assert.deepEqual(doc,original);
});

test('client TV station labels include networks in preview and final without editing the buy',()=>{
  for(const [market,raw,label] of [
    ['arkansas-nwa','KHBS/KHOG','KHBS/KHOG-ABC'],
    ['arkansas-nwa','khog / khbs','KHOG/KHBS-ABC'],
    ['hill-cincinnati','WCPO','WCPO-ABC'],
    ['hill-fresno-ca','KGPE','KGPE-CBS'],['hill-fresno-ca','KFSN','KFSN-ABC'],
    ['hill-fresno-ca','KMPH','KMPH-FOX'],['hill-fresno-ca','KSEE','KSEE-NBC'],
    ['hill-knoxville','WBIR','WBIR-NBC'],['hill-nashville','WTVF','WTVF-CBS'],
    ['springfield-ozarks','KOLR','KOLR-CBS'],['chicagoland','WLS','WLS-ABC'],
    ['chicagoland','WGN-TV','WGN-CW'],['green-bay-appleton','WFRV','WFRV-CBS'],
    ['madison','WISC','WISC-CBS'],['milwaukee-racine-kenosha','WDJT','WDJT-CBS'],
  ]){
    const line=broadcast('1',{marketId:'epic3-'+market,station:raw,program:'News'});
    const doc={...order,lines:[line,{...line,id:'second'}]};
    const original=structuredClone(doc);
    assert.equal(clientBroadcast(line,doc).station,label);
    for(const draft of [true,false]){
      const html=orderPdfMarkup(doc,'',{},draft,true);
      assert.equal(html.split('<td>'+label+'</td>').length,2,label);
      assert.ok(html.includes('<td>MEDIA:</td><td>$370.00</td><td>100.00%</td>'));
    }
    assert.deepEqual(doc,original);
  }
});

test('only unambiguous TV affiliations apply to the matching market and flight',()=>{
  const line=broadcast('1',{marketId:'epic3-arkansas-nwa',station:'KHBS'});
  for(const station of ['KHBS-ABC','KHBS/UNKNOWN','KHBS/KFSM','WISC','KHBS/KHOG-ABC']){
    assert.equal(clientBroadcast({...line,station},order).station,station);
  }
  assert.equal(clientBroadcast({...line,media:'Radio'},order).station,'KHBS');
  assert.equal(clientBroadcast({...line,start:'2026-03-08'},order).station,'KHBS');
  const source={kind:'broadcast' as const,id:'row',label:'TV',facts:[{label:'Affiliation',value:'CBS'}]};
  assert.equal(clientBroadcast({...line,source},order).station,'KHBS');
  assert.equal(clientBroadcast({...line,source,station:'WXYZ'},order).station,'WXYZ-CBS');
  const conflicting={...source,facts:[...source.facts,{label:'Network',value:'NBC'}]};
  assert.equal(clientBroadcast({...line,source:conflicting,station:'WXYZ'},order).station,'WXYZ');
});

test('client preview and final order show weeks on rows and allocate media excluding management fees',()=>{
  const radio=broadcast('4 4 4 4 4',{media:'Radio',station:'KLBJ-AM',program:'Midday',days:'Tu/Th',weeks:5,rate:31000});
  const sports:Line={...flight,id:'sports',marketId,media:'Digital',station:'Jellyfish',program:'YouTube TV - Live Sports',
    days:'Event dates',format:':15 / :30 spots',start:'2027-03-16',end:'2027-04-03',rate:null,quantity:null,
    amount:2256524,feeBasisPoints:1500,impressions:410277,noCharge:false,notes:''};
  const doc={...order,lines:[radio,broadcast('1',{id:'tv',rate:1765000}),
    {...sports,id:'display',program:'Display',days:'M-Su',amount:4919997,feeBasisPoints:null},sports]};
  const original=structuredClone(doc);
  for(const draft of [true,false]){
    const html=orderPdfMarkup(doc,'',{},draft,true);
    assert.match(html,/<h2 data-media="Radio">Broadcast Radio<\/h2>/);
    assert.ok(html.includes('<td>4</td><td>5</td>'));
    assert.ok(html.includes('<td>03/16/27 - 04/03/27</td><td>3</td><td>03/16/27<br>04/03/27</td>'));
    assert.doesNotMatch(html,/Event dates/);
    assert.ok(html.includes('<td>Combined total</td><td>$95,615.21</td><td>$3,384.79</td><td>$99,000.00</td>'));
    const split=html.split('<table class="split">')[1].split('</table>')[0];
    for(const cells of [['TV','$17,650.00','18.46%'],['Radio','$6,200.00','6.48%'],
      ['Digital','$71,765.21','75.06%'],['MEDIA:','$95,615.21','100.00%']]){
      assert.ok(split.includes('<td>'+cells.join('</td><td>')+'</td>'),cells.join(' '));
    }
  }
  assert.deepEqual(doc,original);
  const inherited=orderPdfMarkup({...order,lines:[{...sports,start:'',end:''}]},'',{},true,true);
  assert.ok(inherited.includes('<td>03/16/27 - 04/03/27</td>'));
});

test('Northwest Arkansas MEDIA matches combined media while total due includes fees',()=>{
  const marketId='epic3-arkansas-nwa';
  const digital=(id:string,amount:number,cap?:number):Line=>({
    ...flight,id,marketId,media:'Digital',station:'Vendor',program:id,days:'M-Su',format:'Display',
    rate:null,quantity:null,amount,impressions:100000,noCharge:false,notes:'',
    ...(cap!=null&&{feeBasisPoints:1500,inclusiveCapCents:cap}),
  });
  const doc={...order,lines:[
    broadcast('1',{marketId,rate:133000}),broadcast('1',{id:'radio',marketId,media:'Radio',rate:232000}),
    digital('Display',951000),digital('Amazon Display',1000000),digital('Premium CTV',360000,414000),
    digital('YouTube Video',447826,515000),digital('ESPN In-App',300000,345000),digital('Live Sports',400000,460000),
  ]};
  for(const draft of [true,false]){
    const html=orderPdfMarkup(doc,'',{},draft,true);
    assert.ok(html.includes('<td>Combined total</td><td>$38,238.26</td><td>$2,261.74</td><td>$40,500.00</td>'));
    assert.ok(html.includes('<div class="due"><span>$40,500.00</span>TOPCO TOTAL DUE</div>'));
    const split=html.split('<table class="split">')[1].split('</table>')[0];
    assert.deepEqual([...split.matchAll(/<td>([^<]*)<\/td>/g)].map(m=>m[1]),[
      'TV','$1,330.00','3.48%','Radio','$2,320.00','6.07%',
      'Digital','$34,588.26','90.45%','MEDIA:','$38,238.26','100.00%',
    ]);
  }
});

test('proposal labels survive and event ranges follow the YouTube TV placement only',()=>{
  const line=broadcast('1',{media:'Digital',program:'YouTube TV',days:'Event dates',start:'2028-02-01',end:'2028-02-11',noCharge:true});
  const html=orderPdfMarkup({...order,lines:[line,{...line,id:'other',program:'YouTube Video'}]},'',{},true,true,'Frankie’s Proposed Order');
  assert.ok(html.includes('<small>Frankie’s Proposed Order</small>'));
  assert.ok(html.includes('<td>02/01/28 - 02/11/28</td>'));
  assert.equal(html.match(/<td>Event dates<\/td>/g)?.length,1);
  assert.ok(html.includes('<td>MEDIA:</td><td>$0.00</td><td>0.00%</td>'));
});

test('Mid radio uses the weekday rotation for each active week in the app and print',()=>{
  for(const [days,weekly,expected] of [['M/W/F','7 7','2–3/day M/W/F'],['M/T/TH','8 8','2/day M/Tu/Th/F'],
    ['M-F','8 8 8 8 8 8 5','2/day M/Tu/Th/F (wks 1–6) · 1/day M/Tu/W/Th/F (wk 7)'],
    ['M/W/F','1 1','1/day on 1 of M/W/F']] as const){
    const line=broadcast(weekly,{media:'Radio',marketId:'epic3-colorado-springs',station:'KKFM-FM',days,
      program:'M-F 6-10A',weeks:weekly.split(' ').length});
    const original=structuredClone(line);
    const preview={...line,radioSplit:savedRadioSplit(line)??null,notes:''};
    for(const row of [line,preview]){
      assert.equal(clientBroadcast(row,order).daily,expected);
      assert.ok(orderPdfMarkup({...order,lines:[row]},'',{},false,true).includes(expected));
    }
    assert.equal(clientBroadcast({...line,marketId:'epic3-austin'},order).daily,'');
    assert.deepEqual(line,original);
  }
});

test('Mid weekday rotations agree with Run Days and preserve buyer assignments and non-Mid orders',()=>{
  for(const [n,daily,run] of [[4,'1/day M/Tu/Th/F','M/Tu/Th/F'],[5,'1/day M/Tu/W/Th/F','M-F'],
    [6,'2/day M/W/F','M/W/F'],[8,'2/day M/Tu/Th/F','M/Tu/Th/F']] as const){
    const line=broadcast(n+' '+n,{marketId:'epic3-omaha',station:'KXKT-FM',media:'Radio',program:'M-F 10a-3p',
      days:'M-F',spotsPerWeek:n,weeks:2});
    const before=structuredClone(line);
    for(const input of [line,{...line,radioSplit:savedRadioSplit(line)??null}]){
      const row=clientBroadcast(input,order);
      assert.equal(row.detail,daily);
      assert.equal(row.run,run);
      assert.equal(row.frequency,String(n));
      for(const draft of [true,false]){
        const html=orderPdfMarkup({...order,lines:[input]},'',{},draft,true);
        assert.ok(html.includes('<small>'+daily+'</small>'));
        assert.ok(html.includes('<td>'+run+'</td><td>'+n+'</td>'));
      }
    }
    assert.deepEqual(line,before);
  }
  const six=broadcast('6 6',{media:'Radio',marketId:'epic3-omaha',station:'KEZO-FM',
    program:'M-F 6a-10a',days:'M-F',spotsPerWeek:6,weeks:2});
  for(const change of [{marketId:'epic3-madison'},{start:'2026-03-08'}])
    assert.equal(clientBroadcast({...six,...change},order).detail,'1–2/day M/Tu/W/Th/F');
  assert.equal(clientBroadcast({...six,program:'M-F 6a-7a'},order).detail,'1–2/day M/Tu/W/Th/F');
  assert.equal(clientBroadcast({...six,notes:'2 each Tue and 1 each Mon, Wed, Thu and Fri.'},order).daily,
    '2/day Tu, 1/day M/W/Th/F');
  for(const change of [{quantity:13},{pendingSpots:1},{radioSplit:null},
    {spotAssignments:{dated:{'2027-03-08':1},weekly:{}}}])
    assert.equal(clientBroadcast({...six,...change},order).daily,'');
});

test('Colorado Springs keeps KKFM morning intact and prints the distinct KVOR week 8 rotation',()=>{
  const radio={marketId:'epic3-colorado-springs',media:'Radio',station:'KKFM-FM Classic Rock',weeks:7,
    start:'2027-03-15',end:'2027-05-02'};
  const morning=broadcast('7 7 7 7 7 7 7',{...radio,program:'M-F 6-10A',days:'M/W/F',spotsPerWeek:7,rate:4000});
  const midday=broadcast('8 8 8 8 8 8 8',{...radio,program:'M-F 10A-3P',days:'M/T/TH',spotsPerWeek:8});
  const kvor=broadcast('8 8 8 8 8 8 5',{...radio,station:'KVOR-AM News Talk',program:'M-F 6-9A',days:'M-F'});
  for(const [line,run,daily] of [[morning,'M/W/F','2–3/day M/W/F'],[midday,'M/Tu/Th/F','2/day M/Tu/Th/F'],
    [kvor,'M-F','2/day M/Tu/Th/F (wks 2–7) · 1/day M/Tu/W/Th/F (wk 8)']] as const){
    const row=clientBroadcast(line,order);
    assert.equal(row.run,run);
    assert.equal(row.detail,daily);
    assert.equal(row.note,'');
  }
  assert.equal(morning.quantity,49);
  assert.equal(kvor.quantity,53);
  const limited={...midday,program:'10A-3P'};
  assert.equal(clientBroadcast(limited,order).detail,'2–3/day M/Tu/Th');
  const offered={...limited,days:'Mon/Wed/Fri',marketId:'epic3-hill-cincinnati',
    workbook:{...limited.workbook!,internalNotes:'Offer M-F 10a-3p at $38.00'}};
  const preview={...offered,radioSplit:savedRadioSplit(offered),workbook:{...offered.workbook,internalNotes:''}};
  assert.equal(clientBroadcast(preview,order).detail,'2/day M/Tu/Th/F');
  assert.equal(clientBroadcast(preview,order).run,'M/Tu/Th/F');
});

test('a package daily label requires the matching station, spot counts and spend',()=>{
  const schedule='WTAQ-AM · M–F 6–10 a.m. · $25.00 per spot · 60 spots · by week 10, 10, 10, 10, 10, 10, 0';
  const row=broadcast('',{marketId:'epic3-green-bay-appleton',media:'Radio',days:'M–F 6–10 a.m.',
    station:'WTAQ-AM',program:'M–F 6–10 a.m.',rate:2500,amount:150000,quantity:60});
  row.workbook!.approved={schedule,amount:150000,spots:60,impressions:null,impsLabel:'',placement:'',weekly:''};
  assert.equal(clientBroadcast(row,order).daily,'2/day M/Tu/W/Th/F');
  for(const patch of [{quantity:58},{amount:149999},{station:'OTHER'}])
    assert.equal(clientBroadcast({...row,...patch},order).daily,'');
});

test('printed Mid orders expand rep shorthand and retain the exact saved days and times',()=>{
  for(const [market,station,program,days,title,detail] of [
    ['boise','KTVB','KTVB SAT LN EARLY EDITION','Sa 9:00p-9:30p','KTVB Saturday Late News, Early Edition','Sat 9–9:30P'],
    ['boise','KTVB','KTVB NEWS AT 5PM-THE 208','Mo-Fr 4:56p-5:30p','KTVB News at 5 PM · The 208','M-F 4:56–5:30P'],
    ['denver','KUSA','9NEWS 9PM TUES FLLW NBA','Tu 9:00p-9:30p','9News at 9 PM following the NBA','Tue 9–9:30P'],
    ['colorado-springs','KKTV-CBS','CBS Evening News · Sunday · Sun 5:00p-5:30p','Sun 5:00p–5:30p','CBS Evening News','Sun 5–5:30P'],
    ['omaha','KETV','NewsWatch 7 @ 10p M-F','Mo-Fr 10:00p-10:35p','NewsWatch 7 at 10 PM','M-F 10–10:35P'],
    ['springfield-ozarks','KYTV','KY3 NEWS @ 5PM -M-F','Mo-Fr 5:00p-5:30p','KY3 News at 5 PM','M-F 5–5:30P'],
    ['kansas-city','KCTV-CBS','SU 10P News','SU','KCTV News at 10 PM','Sun 10P'],
    ['kansas-city','KSHB-NBC','SA 5:30P News','SA','KSHB News at 5:30 PM','Sat 5:30P'],
  ]){
    const line=broadcast('1 1',{marketId:'epic3-'+market,station,program,days});
    const copy=structuredClone(line);
    const row=clientBroadcast(line,order);
    assert.equal(row.title,title);
    assert.equal(row.detail,detail);
    assert.ok(orderPdfMarkup({...order,lines:[line]},'',{},false,true).includes(title));
    assert.deepEqual(line,copy);
  }
});
test('Omaha sports uses Afternoon for KOZN 2–6P and preserves the one weekly spot',()=>{
  const line=broadcast('1 1 1 1 1 1',{media:'Radio',marketId:'epic3-omaha',station:'KOZN-AM Sports',
    program:'M-F 2-6P',days:'M/W/F',weeks:6,spotsPerWeek:1});
  const row=clientBroadcast(line,order);
  assert.equal(row.title,'Afternoon · 2–6P');
  assert.equal(row.genre,'Sports');
  assert.equal(row.detail,'1/day on 1 of M/W/F');
  assert.equal(clientBroadcast({...line,program:'M-F 10A-2P'},order).title,'Midday · 10A–2P');
});

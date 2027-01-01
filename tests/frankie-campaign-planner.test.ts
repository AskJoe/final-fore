import assert from 'node:assert/strict';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { planMix, rankSpots, tvCoverage, type Spot } from '../lib/order-assistant/campaign-planning';
import { campaignPrice } from '../lib/order-assistant/campaign-service';
import { priorPlacementMatcher, priorRateMatcher } from '../lib/orders/prior-broadcast';
import { heatMapDataset } from '../lib/orders/heat-map-dataset';
import { quotedOrderFlight } from '../lib/orders/dates';
import { createMarketMcpServer } from '../lib/order-assistant/tools';
import type { MarketOrderAssistant } from '../lib/order-assistant/service';

const flight={start:'2027-03-03',end:'2027-03-09'};
const base:Spot={id:'A',station:'KAAA-FM',program:'Morning drive',medium:'Radio',slot:'M-F 6a-9a',
  format:':30',start:360,end:540,days:[0,1,2,3,4],audience:5000,rate:5000,cpm:1000,priorRate:null,priorCpm:null,
  negotiationRate:null,cpmTargetRate:null,needsNegotiation:false,approved:false,status:'Eligible',
  quoteStart:'2027-03-01',quoteEnd:'2027-03-31',source:'Published quote',locator:'C3',book:'Mar 2026',
  quality:2,onOrder:false,ratingVerified:true,quotedSpotsPerWeek:null};
const policy={enabled:true,radioPattern:'dominant',radioStrategy:'standard',radioBudget:150_000,minRadioMinutes:120,flags:{}} as const;

test('Negotiations authorizes only the exact source and time tier and conflicting approvals require review',()=>{
  const quote={medium:'TV' as const,researchRowId:'program',quoteStart:'2027-03-01',quoteEnd:'2027-03-31',rate:50000};
  const approvals=new Map([[JSON.stringify(['TV','program','2027-03-01','2027-03-31']),46500]]);
  assert.deepEqual(campaignPrice(quote,approvals),{rate:46500,approved:true,priceConflict:false});
  for(const other of [{quoteStart:'2027-03-15'},{researchRowId:'next'},{medium:'Radio' as const}])
    assert.deepEqual(campaignPrice({...quote,...other},approvals),{rate:50000,approved:false,priceConflict:false});
  assert.deepEqual(campaignPrice(quote,approvals,46000),{rate:null,approved:false,priceConflict:true});
});

test('top offers are ranked by audience, including higher-priced options',()=>{
  const expensive={...base,id:'B',station:'KBBB-FM',audience:5200,rate:12000,cpm:2308};
  const repeat={...expensive,id:'C',rate:8000};
  assert.deepEqual(rankSpots([base,expensive,repeat],15).map(spot=>spot.id),['B','A']);
});

test('dominant 3- and 5-hour options stay inside their daily limits and only use flight dates',()=>{
  const five={...base,id:'B',station:'KBBB-FM',start:660,end:960,program:'Midday'};
  const overlap={...base,id:'C',start:480,end:660,program:'Overlapping morning'};
  const result=planMix([base,five,overlap],flight,policy);
  assert.deepEqual(Object.fromEntries(result.recommendations.map(row=>[row.spotId,[row.action,row.perDay,row.total]])),{
    A:['Consider',2,10],B:['Consider',2,10],C:['Hold',undefined,undefined],
  });
  assert.equal(planMix([base,five,overlap],flight,{...policy,radioBudget:125_000}).radioCost,100_000);
  assert.equal(planMix([base,{...five,station:base.station}],flight,policy).recommendations[1].action,'Hold');
});

test('fragmented radio uses one per day across four days for secondary coverage and budget pressure falls back to one per day',()=>{
  const other={...base,id:'B',station:'KBBB-FM'};
  const fragmented={...policy,radioPattern:'fragmented'} as const;
  const recommendations=planMix([base,other],flight,fragmented).recommendations;
  assert.deepEqual(recommendations.map(row=>[row.days,row.perDay,row.total]),[[[0,2,4],2,6],[[0,1,3,4],1,4]]);
  assert.equal(planMix([base],flight,{...policy,radioBudget:25000}).recommendations[0].perDay,1);
  assert.equal(planMix([base],flight,{...fragmented,radioStrategy:'stronger'}).recommendations[0].total,8);
});

test('pending negotiations, unverified ratings, insufficient quote coverage, and limited quotes stop spot counts',()=>{
  const cases:Spot[]=[
    {...base,needsNegotiation:true},
    {...base,ratingVerified:false},
    {...base,quoteStart:'2027-03-08'},
    {...base,quotedSpotsPerWeek:1},
  ];
  assert.deepEqual(cases.map(spot=>planMix([spot],flight,policy).recommendations[0].action),['Negotiate','Verify','Verify','Verify']);
  assert.equal(planMix([base],flight,{...policy,flags:{A:5000}}).recommendations[0].action,'Negotiate');
  assert.equal(planMix([base],flight,{...policy,enabled:false}).recommendations[0].action,'Review');
});

test('the MCP campaign picker advertises a widget and scopes selectable markets to the campaign client',async()=>{
  const fake={
    runtime:{
      directoryStore:{list:async()=>[{version:3,payload:{id:'campaign',name:'Example 2027',year:2027,clientId:'client',workflow:'broadcast',
        markets:[{marketId:'allowed',name:'Allowed market',region:'Mid',start:'2027-03-01',end:'2027-04-01'},
          {marketId:'other',name:'Other market',region:'North'}]}}]},
      share:{directory:async()=>({data:{clients:[{id:'client',marketIds:['allowed']}]}})},
    },
  } as unknown as MarketOrderAssistant;
  const server=createMarketMcpServer(fake),client=new Client({name:'test-host',version:'1.0.0'});
  const [clientTransport,serverTransport]=InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);
  await client.connect(clientTransport);
  try {
    const descriptors=(await client.listTools()).tools;
    assert.ok(descriptors.filter(tool=>/campaign/.test(tool.name)).every(tool=>tool.annotations?.readOnlyHint));
    const opener=descriptors.find(tool=>tool.name==='open_campaign_planner');
    assert.deepEqual(opener?._meta?.ui,{resourceUri:'ui://final-fore/campaign-planner-v3.html'});
    const assets=await client.readResource({uri:'ui://final-fore/campaign-planner-v3.html'});
    const [widget]=assets.contents;
    assert.equal(widget.mimeType,'text/html;profile=mcp-app');
    assert.ok('text' in widget);
    assert.match(widget.text,/prior-price/);
    assert.match(widget.text,/column-sort/);
    assert.match(widget.text,/aria-sort/);
    const response=await client.callTool({name:'open_campaign_planner',arguments:{campaign:'Example',regions:['Mid'],markets:['Other market']}});
    assert.equal(response.isError,undefined);
    assert.ok(response.structuredContent);
    assert.deepEqual(Reflect.get(response.structuredContent,'selectedRegions'),['Mid']);
    assert.deepEqual(Reflect.get(response.structuredContent,'selectedMarkets'),[]);
    const refused=await client.callTool({name:'get_campaign_spots',arguments:{campaignId:'campaign',marketId:'other',revision:3}});
    assert.equal(refused.isError,true);
  } finally { await client.close();await server.close(); }
});

test('Austin-style short dates retain coverage without substituting a different order year',()=>{
  assert.deepEqual(quotedOrderFlight('02/01/27-05/30/27',2027),{start:'2027-02-01',end:'2027-05-30',weeks:null});
  assert.deepEqual(quotedOrderFlight('2/1/2027 – 5/30/2027, 12 ACTIVE weeks',2027),{start:'2027-02-01',end:'2027-05-30',weeks:12});
  assert.equal(quotedOrderFlight('02/01/26-05/30/27',2027),null);
  assert.equal(quotedOrderFlight('02/30/27-05/30/27',2027),null);
});

test('TV protects repeat weeks on a stronger program before adding a cheap station',()=>{
  const period={start:'2027-03-01',end:'2027-03-28'};
  const coverage=tvCoverage(period,[5],[{quantity:2,spotAssignments:{
    weekly:{'2027-03-01':1},dated:{'2027-03-20':1}}}]);
  assert.deepEqual(coverage,{activeWeeks:2,eligibleWeeks:4,openWeeks:['2027-03-08','2027-03-22']});
  const strong:Spot={...base,id:'strong',medium:'TV',station:'KYTV',program:'Saturday Today',approved:true,
    days:[5],audience:20380,rate:22500,cpm:1104,onOrder:true,tvCoverage:coverage};
  const cheap={...strong,id:'cheap',program:'Local news',station:'KOLR',audience:13490,rate:8500,cpm:630,
    onOrder:false,tvCoverage:tvCoverage(period,[5],[])};
  const mix=planMix([cheap,strong],period,policy).recommendations;
  assert.deepEqual(mix.map(r=>[r.spotId,r.action]),[['strong','Consider'],['cheap','Compare']]);
  assert.match(mix[0].reason,/2 of 4 eligible weeks/);
  assert.match(mix[1].reason,/additional weeks on KYTV Saturday Today/);
  assert.deepEqual(planMix([{...cheap,station:'KYTV'},strong],period,policy).recommendations.map(r=>r.action),['Consider','Hold']);
  assert.equal(planMix([{...cheap,audience:strong.audience},strong],period,policy).recommendations[0].spotId,'strong');
  assert.equal(planMix([cheap,{...strong,audience:cheap.audience,tvCoverage:cheap.tvCoverage}],period,policy).recommendations[0].spotId,'cheap');
});

test('TV counts only eligible weeks and does not infer bookings from a flight span',()=>{
  const period={start:'2027-03-07',end:'2027-03-19'};
  assert.deepEqual(tvCoverage(period,[5],[]),{activeWeeks:0,eligibleWeeks:1,openWeeks:['2027-03-08']});
  assert.equal(tvCoverage(period,[5],[{quantity:1}]),undefined);
  assert.equal(tvCoverage(period,[5],[{quantity:1,spotAssignments:{weekly:{},dated:{},pending:1}}]),undefined);
  assert.equal(tvCoverage(period,[5],[{quantity:2,spotAssignments:{weekly:{'2027-03-08':1},dated:{}}}]),undefined);
});

test('a submitted TV price stays in verification until an agreed rate is recorded',()=>{
  const quote={...base,medium:'TV',station:'KXAN',program:'News at 5'} as const;
  const agreed={...quote,id:'agreed',station:'KVUE',approved:true};
  assert.deepEqual(planMix([quote,agreed],flight,policy).recommendations.map(row=>row.action),['Verify','Compare']);
  assert.equal(planMix([agreed],flight,policy).recommendations[0].action,'Consider');
});

test('purchase-order badges match the station, program and time without relying on pricing',()=>{
  const belongs=priorPlacementMatcher([
    {media:'TV',station:'KVUE-ABC',program:'SU 5:30-6P News',days:[6],startMinute:1050,endMinute:1080},
    {media:'TV',station:'KXAN-NBC',program:'M-F 6P News',days:[0,1,2,3,4],startMinute:1080,endMinute:null},
    {media:'Radio',station:'KKMJ-FM Adult Cont.',program:'M-F 10A-3P',days:[0,1,2,3,4],startMinute:600,endMinute:900},
  ]);
  assert.ok(belongs('TV','KVUE','KVUE NEWS AT 530P SUN','Su','Su 5:30p-6:00p'));
  assert.ok(belongs('TV','KXAN','KXAN NEWS 6P','Mo-Fr','Mo-Fr 6:00p-6:30p'));
  assert.ok(belongs('Radio','KKMJ-FM','Midday','Mon/Wed/Fri','10 AM–3 PM'));
  assert.equal(belongs('TV','KVUE','KVUE NEWS AT 530P SAT','Sa','Sa 5:30p-6:00p'),false);
  assert.equal(belongs('TV','KXAN','KXAN SPORTS 6P','M-F','M-F 6:00p-6:30p'),false);
  assert.equal(belongs('Radio','KKMJ-FM','Midday','M-F','11 AM–3 PM'),false);
  assert.equal(belongs('Radio','KKMJ-AM','Midday','M-F','10 AM–3 PM'),false);
});

test('paid benchmarks require matching spot length and coverage and do not choose a disputed price',()=>{
  const prior={station:'KVUE-ABC',program:'M-F 6P News',days:'M-F',format:':30',rate:52500,cpmCents:2100,
    schedule:{days:[0,1,2,3,4],startMinute:1080,endMinute:null},source:'2026 purchase order'};
  const lookup=priorRateMatcher('TV',[prior]);
  assert.deepEqual(lookup('KVUE','KVUE NEWS AT 6P','Mo-Fr','Mo-Fr 6:00p-6:30p','30.0'),
    {rate:52500,cpm:2100,source:'2026 purchase order'});
  assert.equal(lookup('KVUE','KVUE NEWS AT 6P','Mo-Su','Mo-Su 6:00p-6:30p',':30'),null);
  assert.equal(lookup('KVUE','KVUE NEWS AT 6P','Mo-Fr','Mo-Fr 6:00p-6:30p',':15'),null);
  const conflicts=priorRateMatcher('TV',[prior,{...prior,rate:55000}]);
  assert.equal(conflicts('KVUE','KVUE NEWS AT 6P','Mo-Fr','Mo-Fr 6:00p-6:30p',':30'),null);
});

test('a higher per-spot quote uses the prior paid rate as its pending negotiation target',()=>{
  const baseDoc={number:'',date:'',clientName:'Weed Man',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',
    start:'2027-02-22',end:'2027-05-16',notes:'',lines:[]};
  const priorRates=[
    {station:'KVUE-ABC',program:'M-F 6P News',days:'M-F',format:':30',rate:52500,cpmCents:2100},
    {station:'KXAN-NBC',program:'M-F 6P News',days:'M-F',format:':30',rate:85000,cpmCents:2611},
  ];
  const columns=['Station','Program','Schedule','Audience count','Spot rate'].map(label=>({label,width:100}));
  const rows=[
    {station:'KVUE',program:'KVUE NEWS AT 6P',rate:55000,audience:22374},
    {station:'KXAN',program:'KXAN NEWS 6P',rate:77500,audience:27070},
  ].map(({station,program,rate,audience})=>({
    id:station,marketId:'austin',market:'Austin',program,rep:'',firm:'',source:null,
    cells:[station,program,'Mo-Fr 6:00p-6:30p',audience,{value:rate/100,unit:'USD',raw:String(rate/100),locator:'B2'}],
    line:{id:station,marketId:'austin',media:'TV' as const,station,program,days:'Mo-Fr 6:00p-6:30p',format:':30',
      start:'2027-02-01',end:'2027-05-30',rate,quantity:null,amount:null,impressions:null,noCharge:false,notes:''},
  }));
  const data=heatMapDataset(baseDoc,{market:'Austin',marketId:'austin',orderId:'draft',campaign:'campaign',
    revision:12,year:2027,budget:0,priorRates:{TV:priorRates},
    sheets:{TV:{columns,rows,total:2,page:1,pageCount:1,groupOptions:[],filterOptions:{market:[],client:[],rep:[],firm:[]},
      marketCoverage:undefined,quoteFacets:undefined,availability:'available'},Radio:null}});
  assert.deepEqual(data.cards.map(card=>[card.rate,card.priorRate,card.priorCpm,card.negotiationTarget]),[
    [55000,52500,2100,52500],
    [77500,85000,2611,null],
  ]);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {planMix,type Spot} from '../lib/order-assistant/campaign-planning';
import {heatMapDataset} from '../lib/orders/heat-map-dataset';
import {negotiationPicks,negotiationRows,regionsOffers} from '../app/campaign/workbook/regions-data';
import {negotiationGridBatch} from '../app/campaign/workbook/regional-order-grid';

const flight={start:'2027-03-08',end:'2027-03-14'};
const weekdays=[0,1,2,3,4];
const quote:Spot={
  id:'morning',station:'WTAM-AM',medium:'Radio',program:'Morning drive',slot:'M-F 6a-9a',
  format:':30',days:weekdays,start:360,end:540,audience:8000,rate:3200,cpm:400,
  priorRate:null,priorCpm:null,negotiationRate:null,cpmTargetRate:null,needsNegotiation:false,
  approved:true,status:'Eligible',quoteStart:flight.start,quoteEnd:flight.end,source:'Station',locator:'A1',
  book:'March 2026',quality:2,onOrder:false,ratingVerified:true,quotedSpotsPerWeek:null,
};
const options={enabled:true,sarahScheduling:true,flags:{},radioBudget:null,radioPattern:'unconfirmed',
  radioStrategy:'standard',minRadioMinutes:120,minRadioSpots:6} as const;

test('Frankie applies Krista’s weekday caps in the live scheduling mode by offer',()=>{
  const midday={...quote,station:'WMMM-FM',id:'midday',slot:'M-F 10a-3p',start:600,end:900};
  const leaders=planMix([quote,midday],flight,{
    ...options,radioDayparts:{morning:{pattern:'dominant',strategy:'standard'},midday:{pattern:'dominant',strategy:'standard'}},
  });
  const byOffer=Object.fromEntries(leaders.recommendations.map(({spotId,days,perDay,total})=>[spotId,[days,perDay,total]]));
  assert.deepEqual(byOffer,{morning:[weekdays,2,10],midday:[weekdays,2,10]});
});

test('the fragmented and presence patterns allow Krista’s four- and five-spot exceptions',()=>{
  const secondary={...quote,id:'second',station:'WKRK-FM',cpm:500};
  const mix=planMix([quote,secondary],flight,{...options,radioPattern:'fragmented'});
  assert.deepEqual(mix.recommendations.map(({days,perDay,total})=>[days,perDay,total]),[
    [[0,2,4],2,6],[[0,1,3,4],1,4],
  ]);
  assert.equal(planMix([quote],flight,{...options,radioStrategy:'presence'}).recommendations[0].total,5);
  assert.equal(planMix([quote],flight,{...options,radioPattern:'dominant',radioBudget:16000}).recommendations[0].total,5);
  const split={...quote,slot:'M-F 6a-7a / 9a-10a'};
  assert.equal(planMix([split],flight,{...options,radioPattern:'dominant'}).recommendations[0].action,'Review');
});

test('the planner prices only supported patterns within the exact flight, budget and quote',()=>{
  const dominant={...options,radioPattern:'dominant' as const,minRadioSpots:0};
  for(const [n,perDay,days] of [[4,1,[0,1,3,4]],[5,1,weekdays],[6,2,[0,2,4]],[8,2,[0,1,3,4]],[10,2,weekdays]] as const){
    const [rotation]=planMix([{...quote,quotedSpotsPerWeek:n}],flight,dominant).recommendations;
    assert.deepEqual([rotation.total,rotation.perDay,rotation.days],[n,perDay,days]);
    assert.equal(planMix([quote],flight,{...dominant,radioBudget:n*3200}).radioCost,n*3200);
  }
  assert.equal(planMix([{...quote,approved:false}],flight,dominant).recommendations[0].action,'Verify');
  assert.equal(planMix([{...quote,priceConflict:true}],flight,dominant).recommendations[0].action,'Review');
  assert.equal(planMix([{...quote,savedSevenMWF:true}],flight,dominant).recommendations[0].action,'Keep');
  const game={...quote,program:'Colorado Rockies Games',buyerNotes:['Weed Man reports leads.']};
  const [event]=planMix([game],flight,dominant).recommendations;
  assert.equal(event.perDay,undefined);
  assert.match(event.reason,/confirmed game.*reports leads/);
});

test('a higher-audience TV extension uses whole spots at equal spend, subject to availability',()=>{
  const period={start:'2027-03-08',end:'2027-04-04'};
  const tv={...quote,medium:'TV' as const,quoteEnd:period.end,days:[5],program:'News',rate:20000,
    station:'KABC',audience:10000,cpm:2000,priorCpm:2000,tvCoverage:{activeWeeks:1,eligibleWeeks:4,openWeeks:['2027-03-15','2027-03-22','2027-03-29']}};
  const weaker={...tv,id:'other',station:'KXYZ',audience:7000,rate:10000,cpm:1429,savedSpots:4};
  const result=planMix([weaker,tv],period,options);
  assert.match(result.recommendations[0].reason,/historical price/);
  const [trade]=result.tvTrades;
  assert.deepEqual([trade.cost,trade.removed,trade.added,trade.activeWeeksAfter,trade.impressionsDelta],[40000,4,2,3,-8000]);
  assert.equal(planMix([{...weaker,savedSpots:1},tv],period,options).tvTrades.length,0);
  assert.equal(planMix([weaker,{...tv,approved:false}],period,options).tvTrades.length,0);
  assert.match(planMix([{...weaker,oneOffStation:true,savedSpots:1}],period,options).recommendations[0].reason,/single spot/);
});

test('a quote’s recovered News/Talk format drives its rank and negotiations flag',()=>{
  const columns=['Station','Daypart','Program','AQH (people)','Spot rate'].map(label=>({label,width:100}));
  const rows=[
    {id:'wtam-row',station:'WTAM-AM',audience:3575,radioDisplayGenre:'Talk - News/Talk'},
    {id:'music-row',station:'WMJI-FM',audience:5000,radioDisplayGenre:'Classic Hits'},
  ].map(({id,station,audience,radioDisplayGenre})=>({
    id,marketId:'cleveland',market:'Cleveland',program:'M-F 3p-7p',rep:'',firm:'',source:null,radioDisplayGenre,
    cells:[station,'Mo-Fr 3:00p-7:00p','M-F 3p-7p',audience,{value:35,unit:'USD',raw:'35',locator:'E10'}],
    line:{id,marketId:'cleveland',media:'Radio' as const,station,program:'M-F 3p-7p',days:'M-F',
      format:':30',start:flight.start,end:flight.end,rate:3500,quantity:null,amount:null,impressions:null,noCharge:false,notes:''},
  }));
  const data=heatMapDataset({
    number:'',date:'',clientName:'Weed Man',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',...flight,notes:'',lines:[],
  },{
    market:'Cleveland',marketId:'cleveland',orderId:'draft',campaign:'campaign',revision:1,year:2027,budget:0,
    sheets:{TV:null,Radio:{columns,rows,total:2,page:1,pageCount:1,groupOptions:[],filterOptions:{market:[],client:[],rep:[],firm:[]},
      marketCoverage:undefined,quoteFacets:undefined,availability:'available'}},
  });
  const offers=regionsOffers(data);
  assert.deepEqual(offers.ranked.map(({station,rank,needsNegotiation})=>[station,rank,needsNegotiation]),[
    ['WTAM-AM',1,true],['WMJI-FM',2,false],
  ]);
  assert.equal(negotiationPicks(offers)[0]?.radioGenre,'Talk - News/Talk');
});

test('Kansas City flat proposals qualify across the campaign and incomplete rate cards remain in review',()=>{
  const marketId='epic3-kansas-city';
  const proposed={start:'2027-03-01',end:'2027-03-07'};
  const columns=['Station','Daypart','Program','AQH (people)','Spot rate','Source type'].map(label=>({label,width:100}));
  const rows=[
    {id:'news',station:'KMBZ-FM',genre:'News/Talk',period:proposed,price:55,audience:4400,kind:'Katz market proposal'},
    {id:'rate-card',station:'WHB-AM',genre:'Sports',period:{start:'2027-01-04',end:'2027-12-26'},price:80,audience:null,kind:'Radio rate card'},
    {id:'music',station:'KCMO-FM',genre:'Classic Hits',period:proposed,price:100,audience:6500,kind:'Katz market proposal'},
  ].map(({id,station,genre,period,price,audience,kind})=>({
    id,marketId,market:'Kansas City',program:'M-F 7a-10a',rep:'',firm:'',source:null,radioDisplayGenre:genre,
    cells:[station,'M-F 7a-10a','M-F 7a-10a',audience,{value:price,unit:'USD',raw:String(price),locator:'E10'},kind],
    line:{id,marketId,media:'Radio' as const,station,program:'M-F 7a-10a',days:'M-F',format:':30',...period,
      rate:price*100,quantity:null,amount:null,impressions:null,noCharge:false,notes:''},
  }));
  const data=heatMapDataset({number:'',date:'',clientName:'Weed Man',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',...flight,notes:'',lines:[]},
    {market:'Kansas City',marketId,orderId:'draft',campaign:'campaign',revision:1,year:2027,budget:0,
      sheets:{TV:null,Radio:{columns,rows,total:3,page:1,pageCount:1,groupOptions:[],filterOptions:{market:[],client:[],rep:[],firm:[]},
        marketCoverage:undefined,quoteFacets:undefined,availability:'available'}}});
  const offers=regionsOffers(data);
  assert.deepEqual(negotiationPicks(offers).map(slot=>slot.station),['KMBZ-FM']);
  assert.deepEqual(negotiationRows(offers).map(slot=>[slot.station,slot.rate,slot.radioQuoteDates,slot.radioQuoteStatus,slot.reviewOnly]),[
    ['KMBZ-FM',5500,'2027-03-01 – 2027-03-07','Confirm flight inventory',undefined],
    ['WHB-AM',8000,'2027-01-04 – 2027-12-26','Rate card · confirm inventory · No matching audience estimate',true],
  ]);
  const market={id:marketId,title:'Kansas City',region:'Mid',current:[],proposed:[],digital:false};
  const requests=negotiationGridBatch({sheets:[]},'Mid',2027,[{market,offers}]);
  const update=requests.find(request=>request.updateCells)?.updateCells as {
    rows:{values:{userEnteredValue?:{stringValue?:string;numberValue?:number}}[]}[];
  };
  const [news,sports]=update.rows.slice(2);
  assert.equal(news.values[8].userEnteredValue?.numberValue,55);
  assert.equal(news.values[18].userEnteredValue?.stringValue,'2027-03-01 – 2027-03-07');
  assert.equal(news.values[19].userEnteredValue?.stringValue,'Confirm flight inventory');
  assert.equal(sports.values[11].userEnteredValue,undefined);
});

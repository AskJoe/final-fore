import assert from 'node:assert/strict';
import test from 'node:test';
import {broadcastShortlist,isNewsOrSports} from '../lib/orders/broadcast-shortlist';
import {negotiationGridBatch,regionalOrderGridBatch,regionalOrderGridLinks} from '../app/campaign/workbook/regional-order-grid';
import {negotiationPicks,rateIncrease,type RankedSlot,type RegionsMarket} from '../app/campaign/workbook/regions-data';

const flight={start:'2027-03-08',end:'2027-05-30'};
function candidate(id:string,medium:'TV'|'Radio',program:string,audience:number,genre?:string) {
  return {id,medium,program,audience,genre,quoteStart:flight.start,quoteEnd:flight.end};
}

test('both media put news and sports first, then fill to 15 TV and 10 radio',()=>{
  const news=candidate('news','TV','Weekday 6 p.m. News',1500);
  const game=candidate('game','TV','College Basketball',2000);
  const radioSports=candidate('sports','Radio','Morning Drive',1800,'Sports');
  const radioNews=candidate('radio-news','Radio','Midday',2000,'News/Talk');
  const replay=candidate('replay','TV','College Basketball Replay',9000);
  const expired={...candidate('expired','TV','9 p.m. News',99999),quoteStart:'2027-02-01',quoteEnd:'2027-02-28'};
  const invalid={...candidate('invalid','TV','5 p.m. News',95000),quoteStart:undefined,quoteEnd:undefined,invalidQuoteDates:true};
  const other=Array.from({length:18},(_,index)=>[
    candidate('other-tv-'+index,'TV','Drama '+index,8000-index),
    candidate('other-radio-'+index,'Radio','Drive '+index,7000-index,'Classic Hits'),
  ]).flat();
  const result=broadcastShortlist([
    ...other,replay,expired,invalid,game,{...game,id:'alternate quote',researchRowId:'game-row'},
    news,radioSports,radioNews,
  ].map(spot=>spot.id==='game'?{...spot,researchRowId:'game-row'}:spot),flight);
  assert.equal(result.tv.length,15);
  assert.equal(result.radio.length,10);
  assert.deepEqual(result.tv.slice(0,3).map(spot=>spot.id),['alternate quote','news','replay']);
  assert.deepEqual(result.radio.slice(0,3).map(spot=>spot.id),['radio-news','sports','other-radio-0']);
  assert.deepEqual([...result.tv,...result.radio].filter(isNewsOrSports).map(spot=>spot.id),
    ['alternate quote','news','radio-news','sports']);
  assert.ok(!result.tv.some(spot=>spot.id==='expired'));
  assert.ok(!result.tv.some(spot=>spot.id==='invalid'));
});

test('both Mid tabs align TV and radio in one row, keep undocumented negotiated rates blank and highlight the full shortlist entries',()=>{
  function slot(id:string,medium:'TV'|'Radio',priorRate:number|null,rate:number,needsNegotiation:boolean):RankedSlot {
    return {id,rank:1,medium,program:'Program '+id,station:'Station '+id,slot:'M–F',audience:4200,rate,quote:rate,
      source:'rep',priorRate,negotiated:null,negotiationTarget:12500,needsNegotiation};
  }
  const tv={...slot('tv','TV',20000,17500,true),quote:20000,negotiated:17500,priorRateId:'paid-id',priorImpressionsPerSpot:5000};
  const radio={...slot('radio','Radio',2560,3000,true),
    radioSubmittedAudience:2000,priorRateId:'radio-paid-id',priorImpressionsPerSpot:1600};
  const radioWithoutSubmittedAudience={...slot('radio-ranked-only','Radio',null,3000,false),rank:2};
  const filler={...slot('other','TV',12000,17000,false),rank:2};
  const market:RegionsMarket={id:'epic3-boise',region:'Mid',title:'Boise',orderId:'order',currentRevision:5,proposalRevision:2,
    current:[],proposed:[],digital:false};
  const requests=regionalOrderGridBatch({sheets:[]},'Weed Man 2027','Mid',2027,[{
    market,offers:{ranked:[tv,filler,radio,radioWithoutSubmittedAudience],quoted:[],orderPricing:{},unavailable:[]},
  }]);
  type Value={userEnteredValue?:{stringValue?:string;numberValue?:number}};
  const tabs=requests.flatMap(r=>'updateCells' in r?[r.updateCells as {rows:{values:Value[]}[]}]:[]);
  assert.equal(tabs.length,2);
  for(const tab of tabs) {
    const headings=tab.rows[3].values;
    const first=tab.rows[4].values;
    assert.equal(headings[14].userEnteredValue?.stringValue,'TV rank');
    assert.equal(headings[25].userEnteredValue?.stringValue,'Radio rank');
    assert.equal(headings[36].userEnteredValue?.stringValue,'Frankie’s rationale');
    assert.ok(!headings.some(cell=>cell.userEnteredValue?.stringValue==='Source / row'));
    assert.equal(first[15].userEnteredValue?.stringValue,'Station tv');
    assert.equal(first[26].userEnteredValue?.stringValue,'Station radio');
    assert.deepEqual(headings.slice(18,23).map(cell=>cell.userEnteredValue?.stringValue),
      ['2027 rep quote','2027 submitted CPM','2026 paid','2026 paid CPM','2027 negotiated rate']);
    assert.deepEqual(headings.slice(29,34).map(cell=>cell.userEnteredValue?.stringValue),
      ['2027 rep quote','2027 submitted CPM','2026 paid','2026 paid CPM','2027 negotiated rate']);
    assert.equal(first[18].userEnteredValue?.numberValue,175);
    assert.equal(first[19].userEnteredValue?.numberValue,41.67);
    assert.equal(first[20].userEnteredValue?.numberValue,200);
    assert.equal(first[21].userEnteredValue?.numberValue,40);
    assert.equal(first[22].userEnteredValue,undefined);
    assert.equal(first[28].userEnteredValue?.numberValue,4200);
    assert.equal(first[29].userEnteredValue?.numberValue,30);
    assert.equal(first[30].userEnteredValue?.numberValue,15);
    assert.equal(first[31].userEnteredValue?.numberValue,25.6);
    assert.equal(first[32].userEnteredValue?.numberValue,16);
    assert.equal(first[33].userEnteredValue,undefined);
    assert.equal(tab.rows[5].values[28].userEnteredValue?.numberValue,4200);
    assert.equal(tab.rows[5].values[30].userEnteredValue,undefined);
    assert.equal(tab.rows[5].values[20].userEnteredValue?.numberValue,120);
    assert.equal(tab.rows[5].values[21].userEnteredValue,undefined);
  }
  type Fill={range:{startRowIndex:number;endRowIndex:number;startColumnIndex:number;endColumnIndex:number};
    cell:{userEnteredFormat:{backgroundColor?:{red:number;green:number;blue:number}}}};
  const highlights=requests.flatMap(r=>'repeatCell' in r?[r.repeatCell as Fill]:[]).filter(r=>{
    const color=r.cell.userEnteredFormat.backgroundColor;
    return color?.red===1&&color.green===216/255&&color.blue===170/255;
  });
  assert.deepEqual(highlights.map(({range})=>[range.startRowIndex,range.endRowIndex,range.startColumnIndex,range.endColumnIndex]),
    [[4,5,14,25],[4,5,25,36],[4,5,14,25],[4,5,25,36]]);
});

test('the Negotiations tab includes each flagged pick and calculates positive per-spot differences only',()=>{
  const market:RegionsMarket={id:'epic3-boise',region:'Mid',title:'Boise',current:[],proposed:[],digital:false};
  function slot(id:string,priorRate:number|null,rate:number,needsNegotiation=true):RankedSlot {
    return {id,rank:1,medium:'TV',program:id,station:'KAAA',slot:'M–F',audience:4200,rate,quote:rate,
      source:'rep',priorRate,negotiated:null,negotiationTarget:null,needsNegotiation};
  }
  const ranked=[slot('increase',10000,12525),slot('decrease',10000,9900),slot('new',null,7000),
    slot('equal',10000,10000),slot('unflagged',10000,15000,false)];
  const offers={ranked,quoted:[],orderPricing:{},unavailable:[]};
  const picks=negotiationPicks(offers);
  assert.deepEqual(picks.map(pick=>pick.id),['increase','decrease','new','equal']);
  assert.deepEqual(picks.map(rateIncrease),[2525,null,null,null]);
  const existing={sheets:[{properties:{sheetId:202702703,title:'Negotiations',gridProperties:{rowCount:25,columnCount:11}}}]};
  const requests=negotiationGridBatch(existing,'Mid',2027,[{market,offers}]);
  type Row={values:{userEnteredValue?:{stringValue?:string;numberValue?:number}}[]};
  const patch=requests.find(request=>'updateCells' in request)?.updateCells as {rows:Row[]};
  assert.deepEqual(patch.rows.slice(2).map(row=>row.values[4].userEnteredValue?.stringValue),['increase','decrease','new','equal']);
  assert.deepEqual(patch.rows[2].values.slice(7,10).map(c=>c.userEnteredValue?.numberValue),[100,125.25,25.25]);
  assert.deepEqual(patch.rows.slice(3).map(row=>row.values[9].userEnteredValue),[undefined,undefined,undefined]);
  assert.match(regionalOrderGridLinks(existing,'sheet').negotiations?.url??'',/#gid=202702703&range=A1$/);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {broadcastShortlist,isNewsOrSports} from '../lib/orders/broadcast-shortlist';
import {regionalOrderGridBatch} from '../app/campaign/workbook/regional-order-grid';
import type {RankedSlot,RegionsMarket} from '../app/campaign/workbook/regions-data';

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
  const other=Array.from({length:18},(_,index)=>[
    candidate('other-tv-'+index,'TV','Drama '+index,8000-index),
    candidate('other-radio-'+index,'Radio','Drive '+index,7000-index,'Classic Hits'),
  ]).flat();
  const result=broadcastShortlist([
    ...other,replay,expired,game,{...game,id:'alternate quote',researchRowId:'game-row'},
    news,radioSports,radioNews,
  ].map(spot=>spot.id==='game'?{...spot,researchRowId:'game-row'}:spot),flight);
  assert.equal(result.tv.length,15);
  assert.equal(result.radio.length,10);
  assert.deepEqual(result.tv.slice(0,3).map(spot=>spot.id),['alternate quote','news','replay']);
  assert.deepEqual(result.radio.slice(0,3).map(spot=>spot.id),['radio-news','sports','other-radio-0']);
  assert.deepEqual([...result.tv,...result.radio].filter(isNewsOrSports).map(spot=>spot.id),
    ['alternate quote','news','radio-news','sports']);
  assert.ok(!result.tv.some(spot=>spot.id==='expired'));
});

test('both Mid tabs align TV and radio in one row, leave side targets blank, and highlight all ten columns',()=>{
  function slot(id:string,medium:'TV'|'Radio',priorRate:number|null,rate:number,needsNegotiation:boolean):RankedSlot {
    return {id,rank:1,medium,program:'Program '+id,station:'Station '+id,slot:'M–F',audience:4200,rate,quote:rate,
      source:'rep',priorRate,negotiated:null,negotiationTarget:12500,needsNegotiation};
  }
  const tv=slot('tv','TV',20000,17500,true);
  const radio=slot('radio','Radio',null,3000,true);
  const filler={...slot('other','TV',12000,17000,false),rank:2};
  const market:RegionsMarket={id:'epic3-boise',region:'Mid',title:'Boise',orderId:'order',currentRevision:5,proposalRevision:2,
    current:[],proposed:[],digital:false};
  const requests=regionalOrderGridBatch({sheets:[]},'Weed Man 2027','Mid',2027,[{
    market,offers:{ranked:[tv,filler,radio],quoted:[],orderPricing:{},unavailable:[]},
  }]);
  type Value={userEnteredValue?:{stringValue?:string;numberValue?:number}};
  const tabs=requests.flatMap(r=>'updateCells' in r?[r.updateCells as {rows:{values:Value[]}[]}]:[]);
  assert.equal(tabs.length,2);
  for(const tab of tabs) {
    const headings=tab.rows[3].values;
    const first=tab.rows[4].values;
    assert.equal(headings[14].userEnteredValue?.stringValue,'TV rank');
    assert.equal(headings[24].userEnteredValue?.stringValue,'Radio rank');
    assert.equal(headings[34].userEnteredValue?.stringValue,'Frankie’s rationale');
    assert.equal(first[15].userEnteredValue?.stringValue,'Station tv');
    assert.equal(first[25].userEnteredValue?.stringValue,'Station radio');
    assert.equal(first[18].userEnteredValue?.numberValue,200);
    assert.equal(first[20].userEnteredValue,undefined);
    assert.equal(first[30].userEnteredValue,undefined);
  }
  type Fill={range:{startRowIndex:number;endRowIndex:number;startColumnIndex:number;endColumnIndex:number};
    cell:{userEnteredFormat:{backgroundColor?:{red:number;green:number;blue:number}}}};
  const highlights=requests.flatMap(r=>'repeatCell' in r?[r.repeatCell as Fill]:[]).filter(r=>{
    const color=r.cell.userEnteredFormat.backgroundColor;
    return color?.red===1&&color.green===216/255&&color.blue===170/255;
  });
  assert.deepEqual(highlights.map(({range})=>[range.startRowIndex,range.endRowIndex,range.startColumnIndex,range.endColumnIndex]),
    [[4,5,14,24],[4,5,24,34],[4,5,14,24],[4,5,24,34]]);
});

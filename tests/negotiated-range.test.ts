import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizeRange,type RangeSource} from '../app/campaign/region/time-range';
import {rangeKey,rangeToken,resolveRange,rangeOffer,rangeLine,savedRanges,checkRangeNote,createRangeInput} from '../app/campaign/region/range-record';
import {projectBroadcastSchedule} from '../lib/orders/spot-assignments';
import {cleanOrderDocument} from '../lib/orders/store';
import {clientBroadcast} from '../lib/orders/client-broadcast';
import {orderPdfMarkup} from '../lib/orders/print-markup';
import {matchQuote} from '../app/campaign/region/match-quote';

const flight={id:'epic3-boise',start:'2027-03-08',end:'2027-05-30'};
const early:RangeSource={key:'a',researchRowId:'a',medium:'TV',days:[5],station:'KTVB',program:'SAT NEWS AT 5PM',
 format:':30',start:1020,end:1050,slot:'Sa 5-5:30p',quoteStart:'2027-02-01',quoteEnd:'2027-05-30',rate:10000,quotedImpressionsPerSpot:11472};
const late:RangeSource={...early,key:'b',researchRowId:'b',program:'SAT NEWS AT 6PM',start:1080,end:1110,
 slot:'Sa 6-6:30p',quotedImpressionsPerSpot:13440};
const tag=(c:RangeSource)=>({...c,rangeToken:rangeToken(c)!});
const cards=[late,early].map(tag);
const sources=cards.map(c=>c.rangeToken);
const key=rangeKey({sources,reported:12413});
test('Boise keeps the original prices, calculated audience and supplied audience separate',()=>{
 const original=structuredClone(cards);
 const average=resolveRange(rangeKey({sources,reported:null}),cards,flight);
 assert.equal(average.audience,12456);
 assert.equal(Math.round(9000*1000/average.audience),723);
 assert.deepEqual(average.gaps,['5:30 PM–6:00 PM']);
 assert.throws(()=>checkRangeNote(average,''),/Document/);
 const rotation=resolveRange(key,cards,flight);
 assert.equal(rotation.average,12456);
 assert.equal(rotation.audience,12413);
 assert.equal(rotation.days,'Sat 5:00 PM–6:30 PM');
 assert.equal(rotation.start,flight.start);
 assert.equal(rotation.program,'Saturday News Rotation');
 checkRangeNote(rotation,'Rep confirmed wider window and supplied audience.');
 assert.equal(rangeKey({sources:[...sources].reverse(),reported:12413}),key);
 assert.deepEqual(cards,original);
});
test('only valid current sources can be combined or reloaded',()=>{
 for(const change of [{days:[6]},{format:':15'},{station:'OTHER'},{ratingDemo:'Adults'},{start:1035},
  {invalidQuoteDates:true},{quotedImpressionsPerSpot:0},{rate:null},{quoteEnd:'2027-02-28'}]){
  assert.throws(()=>summarizeRange([early,{...late,...change}],flight));
 }
 assert.throws(()=>summarizeRange([early,early],flight),/overlap/);
 assert.throws(()=>resolveRange(key,[tag({...late,rate:7000}),tag(early)],flight),/source changed/);
 assert.throws(()=>resolveRange(key,[...cards,cards[0]],flight),/source changed/);
 const saved=[{id:'test',media:'TV',quote_key:key}];
 assert.equal(savedRanges(saved,[],flight).unavailable,1);
 assert.equal(savedRanges(saved,cards,flight).ranges[0].id,'rotation:test');
 assert.equal(matchQuote({key},'TV',flight.start,flight.end,[]),key);
 for(const reported of [0,-1,1.2,'12413']){
  assert.equal(createRangeInput.safeParse({market:flight.id,range:{sources,reported},rate:9000,note:'Test',confirmGap:true,approve:true}).success,false);
 }
});
test('another market can combine contiguous radio dayparts within their common flight',()=>{
 const radio=[early,{...late,start:1050,quoteStart:'2027-04-05'}].map(c=>tag({...c,station:'Local FM',medium:'Radio',days:[0,1,2,3,4]}));
 const combined=resolveRange(rangeKey({sources:radio.map(c=>c.rangeToken),reported:null}),radio,{...flight,id:'another'});
 assert.equal(combined.start,'2027-04-05');
 assert.equal(combined.days,'M-F 5:00 PM–6:30 PM');
 assert.equal(combined.gaps.length,0);
 checkRangeNote(combined,'');
});
test('approved range projects as one placement through order validation and client PDF markup',()=>{
 const line=rangeLine(rangeOffer(resolveRange(key,cards,flight),'test'),flight.id,9000);
 const result=projectBroadcastSchedule(line,flight,{dated:{},weekly:{[flight.start]:1}});
 assert.ok(result.line,result.error??'Missing projected order line');
 const doc=cleanOrderDocument({...flight,clientName:'Topco Weed Man',lines:[result.line]},{marketIds:[flight.id],workflow:'broadcast'});
 const [item]=doc.lines;
 assert.equal(item.quantity,1);
 assert.equal(item.impressions,12413);
 assert.equal(item.calculatedCpm,725);
 assert.equal(item.source?.id,'rotation:test');
 assert.match(clientBroadcast(item,doc).detail,/Sat 5–6:30P/);
 const html=orderPdfMarkup(doc,'',{[flight.id]:'Boise'},true,true);
 assert.match(html,/Saturday News Rotation/);
 assert.match(html,/\$7\.25/);
 assert.doesNotMatch(html,/Buyer supplied|Program average|SAT NEWS AT 6PM/);
});

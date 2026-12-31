import {test} from 'node:test';
import assert from 'node:assert/strict';
import {submissionFields,submissionLabels} from '../app/campaign/region/reviewed-submissions';

const campaign='d4d1cf68-9534-4573-aa04-038badd64625';
const fresno='epic3-hill-fresno-ca';
const radio:Parameters<typeof submissionFields>[0]={medium:'Radio',station:'WUBE-FM',program:'M-F 6a-10a',slot:'M-F 6a-10a',
 source:'072a727e-00fd-46ce-9446-41a8957ac84f',sourceType:'Katz market proposal',rate:12000,audience:5000,submitted:5000,quotedImpressionsPerSpot:25500/5};
const tv:typeof radio={medium:'TV',source:'955ec317-0f8f-4bc2-9ab9-8900dc61e2a9',station:'WSMV',program:'WSMV 4 NEWS TODAY 6a',
 slot:'Mo-Fr 5:00a-6:00a',rate:16500,audience:14660,submitted:14660};

test('Katz uses impressions per spot rather than rounded AQH, without changing the quote',()=>{
 const projected={...radio,...submissionFields(radio,campaign,'epic3-hill-cincinnati')};
 assert.equal(projected.submitted,5100);
 assert.equal(projected.audience,5100);
 assert.equal(Math.round(projected.cpm!),2353);
 assert.equal(projected.rate,12000);
 assert.equal(radio.audience,5000);
 assert.deepEqual(submissionFields(radio,'another','epic3-hill-cincinnati'),{});
 assert.deepEqual(submissionFields(radio,campaign,'epic3-boise'),{});
 assert.deepEqual(submissionFields({...radio,sourceType:'Radio rate card'},campaign,'epic3-hill-cincinnati'),{});
});

test('zero AQH with a single placeholder impression cannot generate a CPM',()=>{
 const quoted={...radio,station:'KGGO-FM',source:'2178b258-2ad0-4bfc-be15-51ff938100c7',rate:3300,submitted:null,audience:null,quotedImpressionsPerSpot:1};
 const corrected={...quoted,...submissionFields(quoted,campaign,'epic3-des-moines')};
 assert.equal(corrected.quotedImpressionsPerSpot,undefined);
 assert.equal(corrected.submitted,null);
 assert.equal(corrected.cpm,null);
 assert.equal(corrected.rate,3300);
 assert.match(submissionLabels(corrected,campaign,'epic3-des-moines').audienceNote!,/no usable audience/);
 assert.deepEqual(submissionFields({...radio,quotedImpressionsPerSpot:undefined},campaign,fresno),{});
});

test('the matching KMJ simulcast gets its station format',()=>{
 const kmj={...radio,station:'KMJ-AM/FM',sourceType:'Cumulus schedule',source:'30964a84-e72d-48d0-a8a7-9488c34451d0'};
 assert.equal(submissionFields(kmj,campaign,fresno).radioDisplayGenre,'News/Talk');
});

test('WSMV uses the time below the program, only for the reviewed file',()=>{
 const market='epic3-hill-nashville';
 for(const [row,start,end] of [[12,300,360],[14,360,420],[16,420,540],[60,38,73]]){
  const card={...tv,locator:'Excel Builder Avails!B'+row};
  const projection=submissionFields(card,campaign,market);
  assert.equal(projection.start,start);
  assert.equal(projection.end,end);
  assert.deepEqual(submissionFields({...card,source:'different'},campaign,market),{});
  assert.equal(submissionLabels(card,campaign,market).fullTitle,tv.program);
 }
});

test('KFSN early weekend programs do not inherit the weekday GMA slot',()=>{
 for(const row of [15,16]){
  const card={...tv,station:'KFSN-TV',source:'e514054a-f1e2-491a-b1a6-4cf8a13c6934',locator:'Sheet!G'+row};
  const projection=submissionFields(card,campaign,fresno);
  assert.deepEqual(projection.days,[5,6]);
  assert.equal(projection.start,(row-11)*60);
  assert.equal(projection.end,(row-10)*60);
 }
});

test('KFRE values reconcile to the supplied CPM and never override a populated audience',()=>{
 const card={...tv,station:'KFRE',source:'1e4618c1-9f52-4d6e-977d-3afa3a355336',audience:null,submitted:null,rate:600,locator:'AVAIL!E14'};
 assert.equal(submissionLabels(card,campaign,fresno).stationLabel,'KFRE-CW');
 assert.equal(Math.round(submissionFields(card,campaign,fresno).cpm!),8571);
 for(const [index,expected] of [70,80,100,760,410].entries())
  assert.equal(submissionFields({...card,locator:'AVAIL!E'+(14+index)},campaign,fresno).submitted,expected);
 assert.deepEqual(submissionFields({...card,audience:120},campaign,fresno),{});
});

test('Boise FOX9 quotes show separate periods and reported numbers without guessing units or changing booking dates',()=>{
 const card={...tv,source:'9e625fca-c1df-4551-828b-6b8bfb3f799a',station:'KNIN',program:'FOX9 THIS MORNING',audience:null,submitted:null,rate:1500};
 for(const [row,dates,value] of [['19','Feb 1 – Mar 28','0.90'],['20','Mar 29 – May 30','0.83']]){
  const quote={...card,locator:'AVAIL!B'+row};
  const labels=submissionLabels(quote,campaign,'epic3-boise');
  assert.equal(labels.submittedWindow,dates);
  assert.ok(labels.audienceNote?.includes(value));
  assert.deepEqual(submissionFields(quote,campaign,'epic3-boise'),{});
 }
});

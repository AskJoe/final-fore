import assert from 'node:assert/strict';
import test from 'node:test';
import {negotiationGridBatch,negotiationNotesRange} from '../app/campaign/workbook/regional-order-grid';
import type {RankedSlot,RegionsMarket} from '../app/campaign/workbook/regions-data';
import {negotiationColumns} from '../app/campaign/workbook/regions-grid';

const market:RegionsMarket={id:'epic3-boise',region:'Mid',title:'Boise',current:[],proposed:[],digital:false};
const sheetId=202702703;
const metadata=(columnCount:number)=>({sheets:[{properties:{
  sheetId,title:'Negotiations',gridProperties:{rowCount:5,columnCount},
}}]});
const seededKey=(id:string)=>JSON.stringify([market.id,id]);
const slot=(id:string,program:string,rank:number):RankedSlot=>({
  id,slotId:id,medium:'TV',rank,station:'KTVB',program,slot:'Mo-Fr 5:30p-6:00p',
  source:'quote-file',rate:15000,quote:15000,negotiated:null,negotiationTarget:null,audience:12000,needsNegotiation:true,
});
const saved=(rank:number,program:string,note:string,key?:string)=>[
  'Boise','TV',rank,'KTVB',program,'Mo-Fr 5:30p-6:00p',12000,null,150,null,12.50,null,null,null,null,null,note,
  ...(key?[key]:[]),
];
const headings=[...negotiationColumns(2027,true),'Note and new price'];
const beforeRadioHeadings=headings.filter(heading=>!/^Radio quote (?:dates|status)$/.test(heading));
const oldHeadings=beforeRadioHeadings.filter(heading=>!/^20\d\d (?:submitted|paid) imps \/ spot$/.test(heading));
const migratedRow=(row:ReturnType<typeof saved>)=>[
  ...row.slice(0,10),12000,row[10],null,...row.slice(11,16),null,null,...row.slice(16),
];

type Move={source:{sheetId:number;dimension:string;startIndex:number;endIndex:number};destinationIndex:number};
type Update={
  range?:{startColumnIndex:number;endColumnIndex:number};
  start?:{columnIndex:number;rowIndex:number};
  rows:{values:{userEnteredValue?:{stringValue?:string}}[]}[];
};
function movesFrom(requests:Record<string,unknown>[]) {
  return requests.flatMap(request=>'moveDimension' in request?[request.moveDimension as Move]:[]);
}
function updatesFrom(requests:Record<string,unknown>[]) {
  return requests.flatMap(request=>'updateCells' in request?[request.updateCells as Update]:[]);
}
function assertNotesOutsideWrites(updates:Update[]) {
  assert.ok(updates.every(update=>update.range?update.range.endColumnIndex<=20:update.start?.columnIndex!==20));
}

test('migration inserts the impression columns before writing and moves existing notes with their placements',()=>{
  const morning=slot('morning','Morning News',2);
  const evening=slot('evening','Evening News',1);
  const requests=negotiationGridBatch(metadata(17),'Mid',2027,[{
    market,offers:{ranked:[evening,morning],quoted:[],orderPricing:{},unavailable:[]},
  }],[oldHeadings,saved(1,'Morning News','Morning price'),saved(2,'Evening News','Evening price')]);
  assert.equal(negotiationNotesRange(metadata(17)),"'Negotiations'!A2:Q5");
  assert.deepEqual(requests.slice(0,4).map(request=>request.insertDimension),[16,16,11,10].map(startIndex=>({
    range:{sheetId,dimension:'COLUMNS',startIndex,endIndex:startIndex+1},inheritFromBefore:true,
  })));
  assert.deepEqual(movesFrom(requests),[
    {source:{sheetId,dimension:'ROWS',startIndex:3,endIndex:4},destinationIndex:2},
  ]);
  const updates=updatesFrom(requests);
  assertNotesOutsideWrites(updates);
  const ids=updates.find(update=>update.start?.columnIndex===21);
  assert.deepEqual(ids?.rows.map(row=>row.values[0].userEnteredValue?.stringValue),
    ['Final Fore placement ID',seededKey('evening'),seededKey('morning')]);
});

test('subsequent refresh moves notes by placement ID when labels change and keeps notes for placements off the list',()=>{
  const revised=slot('evening','Evening News at 5:30',1);
  const requests=negotiationGridBatch(metadata(22),'Mid',2027,[{
    market,offers:{ranked:[revised],quoted:[],orderPricing:{},unavailable:[]},
  }],[[...headings,'Final Fore placement ID'],
    migratedRow(saved(1,'Morning News','Morning price',seededKey('morning'))),
    migratedRow(saved(2,'Evening News','Evening price',seededKey('evening'))),
  ]);
  assert.equal(negotiationNotesRange(metadata(20)),"'Negotiations'!A2:T5");
  assert.equal(negotiationNotesRange(metadata(22)),"'Negotiations'!A2:V5");
  assert.ok(!requests.some(request=>request.insertDimension));
  assert.deepEqual(movesFrom(requests),[
    {source:{sheetId,dimension:'ROWS',startIndex:3,endIndex:4},destinationIndex:2},
  ]);
  const updates=updatesFrom(requests);
  assertNotesOutsideWrites(updates);
  const offList=updates.find(update=>update.start?.columnIndex===2);
  assert.equal(offList?.start?.rowIndex,3);
  assert.equal(offList?.rows[0].values[0].userEnteredValue?.stringValue,'Off list');
});

test('the existing Mid layout moves notes and stable IDs right when radio quote columns are inserted',()=>{
  const evening=slot('evening','Evening News',1);
  const oldRow=migratedRow(saved(1,'Old title','My buyer note',seededKey('evening')));
  oldRow.splice(18,2);
  const requests=negotiationGridBatch(metadata(20),'Mid',2027,[{
    market,offers:{ranked:[evening],quoted:[],orderPricing:{},unavailable:[]},
  }],[[...beforeRadioHeadings,'Final Fore placement ID'],oldRow]);
  assert.deepEqual(requests.slice(0,2).map(request=>request.insertDimension),[18,18].map(startIndex=>({
    range:{sheetId,dimension:'COLUMNS',startIndex,endIndex:startIndex+1},inheritFromBefore:true,
  })));
  assert.deepEqual(movesFrom(requests),[]);
  assertNotesOutsideWrites(updatesFrom(requests));
});


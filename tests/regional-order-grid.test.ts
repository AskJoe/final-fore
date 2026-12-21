import assert from 'node:assert/strict';
import test from 'node:test';
import {mirrorPublishedRationaleCharts,regionalOrderGridBatch,regionalOrderGridLinks,verifyOrderGridCharts} from '../app/campaign/workbook/regional-order-grid';
import {regionsLine,type RankedSlot,type RegionsMarket} from '../app/campaign/workbook/regions-data';
import {placementPricing} from '../app/campaign/workbook/regions-grid';
import type {OrderLine} from '../lib/orders/store';

const marketId='epic3-boise';
const line:OrderLine={id:'current-slot',marketId,media:'TV',station:'KTVB',program:'Wake Up Idaho · M-F 6-7A',days:'M-F',
  start:'2027-03-08',end:'2027-05-30',format:':30',rate:15000,quantity:7,amount:null,impressions:61698,noCharge:false,notes:''};
const order=regionsLine(line,2027);
const draft={...order,id:'draft-slot'};
const market:RegionsMarket={id:marketId,region:'Mid',title:'Boise',orderId:'order',currentRevision:5,proposalRevision:2,
  current:[order],proposed:[draft],digital:false};
const placed={id:'saved',medium:'TV',station:'KTVB',program:line.program,format:':30',priorRate:12500,priorRateId:'verified-paid',
  priorRateSource:'Signed purchase order · row 59',slotId:'stable-slot',rank:0} as RankedSlot;
const quote={...placed,id:'rep',rank:1,rate:15000,quote:15000,negotiationTarget:12500,quoteStart:'2027-02-01',quoteEnd:'2027-05-30'};
const originalChart={chartId:1,spec:{altText:'Final Fore epic3-boise performance chart',title:'Boise comparison'}};
const originalMeta={sheets:[{properties:{sheetId:0,title:'Market rationales',gridProperties:{rowCount:563,columnCount:66}},
  charts:[originalChart]}],namedRanges:[{namedRangeId:'prior',name:'ff_market_epic3_boise',range:{sheetId:0,
  startRowIndex:2,endRowIndex:35,startColumnIndex:0,endColumnIndex:15}}]};
type TabUpdate={range:{sheetId:number};rows:{values:{userEnteredValue?:Record<string,unknown>;note?:string}[]}[]};
test('Mid order tabs export different order revisions and preserve published rationale separately',()=>{
  const current={...market,current:[{...order,rate:12500,total:87500}]};
  const requests=regionalOrderGridBatch(originalMeta,'Weed Man 2027','Mid',2027,[{market:current,offers:{
    ranked:[quote],quoted:[quote],orderPricing:{[order.id]:placed},proposalPricing:{[draft.id]:{...placed,priorRate:null,slotId:undefined}},
    slotCatalogRevision:1,unavailable:[],
  }}]);
  const updates=requests.flatMap(request=>'updateCells' in request?[request.updateCells as TabUpdate]:[]);
  assert.equal(updates.length,2);
  assert.ok(updates.every(update=>update.range.sheetId!==0));
  for(const tab of updates)assert.deepEqual(tab.rows[3].values.slice(3,6).map(cell=>cell.userEnteredValue?.stringValue),
    ['2027 rep quote','2026 paid','2027 negotiated rate']);
  assert.deepEqual(updates[0].rows[4].values.slice(3,6).map(cell=>cell.userEnteredValue?.numberValue),[150,125,undefined]);
  assert.equal(updates[0].rows[4].values[4].note,'Signed purchase order · row 59');
  assert.equal(updates[0].rows[4].values[7].userEnteredValue?.numberValue,875);
  assert.equal(updates[0].rows[4].values[12].userEnteredValue?.numberValue,125);
  assert.equal(updates[1].rows[4].values[4].userEnteredValue,undefined);
  assert.match(updates[1].rows[4].values[4].note??'',/no verified paid-rate link/);
  assert.equal(updates[1].rows[4].values[20].userEnteredValue?.numberValue,125);
  const rationale=updates[1].rows[3].values.findIndex(cell=>cell.userEnteredValue?.stringValue==='Frankie’s rationale');
  assert.match(String(updates[1].rows[4].values[rationale].userEnteredValue?.formulaValue),/Market rationales'!B4/);
  assert.match(String(updates[1].rows[7].values[rationale+1].userEnteredValue?.formulaValue),/Market rationales'!B8/);
  assert.match(String(updates[1].rows[7].values[rationale+2].userEnteredValue?.formulaValue),/Market rationales'!C8/);
  const charts=requests.flatMap(request=>'addChart' in request?[request.addChart as {
    chart:{position:{overlayPosition:{anchorCell:{columnIndex:number;rowIndex:number};offsetXPixels:number;widthPixels:number}}}
  }]:[]);
  assert.equal(charts.length,2);
  const chartColumn=updates[1].rows[3].values.findIndex(cell=>cell.userEnteredValue?.stringValue==='Frankie’s charts');
  for(const {chart:{position:{overlayPosition:position}}} of charts) {
    assert.equal(position.anchorCell.columnIndex,chartColumn);
    assert.equal(position.anchorCell.rowIndex,4);
    assert.equal(position.offsetXPixels,8);
    assert.equal(position.widthPixels,650);
  }
});
test('order tab links jump to the selected market and rationale chart updates remain scoped',()=>{
  const existing={sheets:[...originalMeta.sheets,{properties:{sheetId:202702701,title:'Current Order',
    gridProperties:{rowCount:600,columnCount:26}},charts:[]}],namedRanges:[...originalMeta.namedRanges,
    {namedRangeId:'grid',name:'ff_grid_current_epic3_boise',range:{sheetId:202702701,startRowIndex:4,endRowIndex:37,
      startColumnIndex:0,endColumnIndex:26}}]};
  assert.match(regionalOrderGridLinks(existing,'sheet').current?.markets.epic3_boise??'',/#gid=202702701&range=A5$/);
  assert.equal(mirrorPublishedRationaleCharts(existing,marketId,[originalChart]).length,1);
  assert.deepEqual(mirrorPublishedRationaleCharts(existing,'epic3-cleveland',[originalChart]),[]);
});

test('refresh confirms the actual mirrored chart names and chart column',()=>{
  const requests=regionalOrderGridBatch(originalMeta,'Weed Man 2027','Mid',2027,[{market}]);
  const mirrored=requests.flatMap(request=>'addChart' in request?[(request.addChart as {chart:{
    chartId:number;spec:{altText:string};position:{overlayPosition:{anchorCell:{sheetId:number;columnIndex:number}}};
  }}).chart]:[]);
  const namedRanges=requests.flatMap(request=>'addNamedRange' in request?[{
    ...(request.addNamedRange as {namedRange:{name:string;range:object}}).namedRange,namedRangeId:'grid-'+requests.indexOf(request),
  }]:[]);
  const updated={
    sheets:[...originalMeta.sheets,...[[202702701,'Current Order'],[202702702,'Frankie Draft']].map(([sheetId,title])=>({
      properties:{sheetId,title,gridProperties:{rowCount:100,columnCount:40}},
      charts:mirrored.filter(chart=>chart.position.overlayPosition.anchorCell.sheetId===sheetId),
    }))],namedRanges:[...originalMeta.namedRanges,...namedRanges],
  };
  assert.doesNotThrow(()=>verifyOrderGridCharts(updated));
  mirrored[0].position.overlayPosition.anchorCell.columnIndex=18;
  assert.throws(()=>verifyOrderGridCharts(updated),/Google did not verify the chart placement/);
});

test('equivalent rep quote copies on one reviewed slot retain the saved order comparison',()=>{
  const original={...quote,slot:'M-F 6–7 a.m.',researchRowId:'original-quote',source:'original-file'};
  const copy={...original,id:'copy',researchRowId:'rep-copy',source:'rep-copy-file'};
  const options={ranked:[],quoted:[original,copy],orderPricing:{[order.id]:placed},slotCatalogRevision:2,unavailable:[]};
  const comparison=placementPricing(order,options,order,'current');
  assert.equal(comparison.original,15000);
  assert.equal(comparison.prior,12500);
  assert.equal(comparison.quotedHours,'M-F 6–7 a.m.');
  assert.equal(comparison.target,12500);
  assert.equal(placementPricing({...order,rate:12500},options,order,'current').target,null);
  const direct=placementPricing({...order,researchRowId:'rep-copy',sourceId:'rep-copy-file'},options,order,'current');
  assert.equal(direct.file,'rep-copy-file');
});

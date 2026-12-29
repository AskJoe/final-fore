import test from 'node:test';
import assert from 'node:assert/strict';
import {workbookDigitalPlans,isWorkbookDigitalPlan} from '../lib/orders/workbook-digital-plan';
import {orderLineCharges} from '../lib/orders/metrics';

const campaign={id:'d4d1cf68-9534-4573-aa04-038badd64625',clientId:'epic3',year:2027};
const flight={start:'2027-03-08',end:'2027-05-30'};
const markets=[
 ['epic3-hill-cincinnati',3600000,2,777268],
 ['epic3-hill-lexington-ky',2700000,3,1694528],
 ['epic3-hill-memphis',2700000,3,1573530],
 ['epic3-hill-nashville',5175000,6,2904149],
] as const;

test('the approved Mid workbook plans match each all-in cap and forecast',()=>{
 for(const [id,budget,count,impressions] of markets){
  const lines=workbookDigitalPlans(campaign,id,flight);
  assert.equal(lines.length,count);
  assert.equal(new Set(lines.map(line=>line.id)).size,count);
  assert.equal(lines.reduce((sum,line)=>sum+(orderLineCharges(line).due??0),0),budget);
  assert.equal(lines.reduce((sum,line)=>sum+(line.impressions??0),0),impressions);
  assert.ok(lines.every(line=>line.marketId===id&&isWorkbookDigitalPlan(line)&&line.source?.url?.includes('docs.google.com')));
 }
});
test('workbook plans are limited to the named campaign, market and complete flight',()=>{
 assert.deepEqual(workbookDigitalPlans({...campaign,year:2026},markets[0][0],flight),[]);
 assert.deepEqual(workbookDigitalPlans(campaign,'epic3-denver',flight),[]);
 assert.deepEqual(workbookDigitalPlans(campaign,markets[0][0],{...flight,end:'2027-05-27'}),[]);
});

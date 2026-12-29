import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {workbookDigitalPlans,isWorkbookDigitalPlan} from '../lib/orders/workbook-digital-plan';
import {orderLineCharges} from '../lib/orders/metrics';

const campaign={id:'d4d1cf68-9534-4573-aa04-038badd64625',clientId:'epic3',year:2027};
const flight={start:'2027-03-08',end:'2027-05-30'};
const markets=[
 ['epic3-hill-cincinnati',1000000,387463,{'Premium CTV':500000,'Streaming radio':500000}],
 ['epic3-hill-memphis',1322000,589245,{'YouTube Video':272000,'Streaming radio':500000,'Premium CTV':550000}],
 ['epic3-hill-nashville',2980000,2557114,{'Premium CTV':700000,'Streaming radio':500000,'YouTube TV':580000,
   'ESPN Pushdown Display':500000,'ESPN In-App':200000,'YouTube Video':500000}],
] as const;

test('the Mid workbook update includes the specified lines and exact all-in amounts',()=>{
 for(const [id,budget,impressions,placements] of markets){
  const lines=workbookDigitalPlans(campaign,id,flight);
  assert.equal(new Set(lines.map(line=>line.id)).size,lines.length);
  assert.deepEqual(Object.fromEntries(lines.map(line=>[line.program,orderLineCharges(line).due])),placements);
  assert.equal(lines.reduce((sum,line)=>sum+(orderLineCharges(line).due??0),0),budget);
  assert.equal(lines.reduce((sum,line)=>sum+(line.impressions??0),0),impressions);
  assert.ok(lines.every(line=>line.marketId===id&&isWorkbookDigitalPlan(line)&&line.source?.url?.includes('docs.google.com')));
 }
});
test('workbook plans are limited to the named campaign, market and complete flight',()=>{
 assert.deepEqual(workbookDigitalPlans({...campaign,year:2026},markets[0][0],flight),[]);
 assert.deepEqual(workbookDigitalPlans(campaign,'epic3-denver',flight),[]);
 assert.deepEqual(workbookDigitalPlans(campaign,'epic3-hill-lexington-ky',flight),[]);
 assert.deepEqual(workbookDigitalPlans(campaign,markets[0][0],{...flight,end:'2027-05-27'}),[]);
});

test('applying workbook changes preserves all schedule lines outside the listed placements',()=>{
 const source=readFileSync('app/campaign/region/order-history.js','utf8');
 const existing=[
  {media:'Digital',station:'iHeart',show:'Streaming radio',lineId:'radio',start:flight.start,end:flight.end,pos:0},
  {media:'Digital',station:'iHeart',show:'Core Display',lineId:'display',start:flight.start,end:flight.end,pos:1},
  {media:'Radio',station:'Local',show:'Morning',lineId:'broadcast',start:flight.start,end:flight.end,pos:2},
 ];
 const planned=workbookDigitalPlans(campaign,markets[0][0],flight).map(line=>({
  media:line.media,station:line.station,show:line.program,start:line.start,end:line.end,
 }));
 const entries=[...existing,...planned];
 const state=new Map(entries.map((row,index)=>[row,{on:index<existing.length,scheduled:index<existing.length}]));
 const confirm={onclick:()=>{}};
 const saved:string[]=[];
 const market={changes:{},title:'Cincinnati'};
 runInNewContext(source+'\nperformOrder=(_,action)=>save(action);applyDigitalWorkbookPlan(market,planned);',{
  market,planned,pool:()=>entries,line:(r:typeof entries[number])=>state.get(r),priceChanged:()=>false,
  scheduleRows:()=>entries.filter(r=>state.get(r)?.on),
  digital:(r:typeof entries[number])=>r.media==='Digital',
  saveJobs:new Map(),scheduleKey:()=>'',dialog:()=>{},modal:{close:()=>{}},$:()=>confirm,
  esc:String,name:()=>'',money:String,rateOf:()=>0,save:(action:string)=>saved.push(action),
 });
 assert.deepEqual(saved,[]);
 confirm.onclick();
 assert.deepEqual(saved,['save']);
 assert.deepEqual(entries.filter(r=>state.get(r)?.on).map(r=>r.show),
  ['Core Display','Morning','Premium CTV','Streaming radio']);
});

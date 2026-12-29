import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as scheduleLink from '../app/campaign/region/match-quote';
import {editableQuoteWindow,quoteScheduleWindow} from '../lib/orders/quote-flight';
import {projectBroadcastSchedule} from '../lib/orders/spot-assignments';
import type {OrderLine} from '../lib/orders/store';

const flight={start:'2027-03-08',end:'2027-05-30'};
const quoted={quoteStart:'2027-02-01',quoteEnd:'2027-03-28'};
const clipped={start:flight.start,end:quoted.quoteEnd};
const flat={...quoted,tieredQuote:false};
const tiered={...quoted,tieredQuote:true};
const scripts=['placements','schedule','order-history'].map(file=>
 readFileSync('app/campaign/region/'+file+'.js','utf8')).join('\n');

function schedule(tieredQuote:boolean,saved:boolean){
 const events={addEventListener(){}};
 return runInNewContext(scripts+`
 initMarket(m);
 const card={...quoted,tieredQuote,key:'krfx',medium:'Radio',station:'KRFX-FM',slot:'M-F 10a-3p',
  researchRowId:'krfx-source',rate:10000,quotedImpressionsPerSpot:5300,index:0,shortlist:true};
 attachOffers(m,{cards:[card],saved:[],digital:[],unquoted:[]});
 const offer=m.rows[0];
 if(saved){
  attachSchedule(m,{header:{start:m.start,end:m.end},links:{line:{key:'krfx'}},placements:[
   {id:'line',media:'Radio',...clipped,rate:10000,count:30,weekly:'10 10 10',total:300000,audience:5300,imps:159000}
  ]});
 }
 const s=line(offer);
 const before={count:s.count,limit:flightWeeks(offer).length,end:facts(offer).end};
 s.on=true;
 distribute(s,flightWeeks(offer),flightWeeks(offer).length*10);
 s.edited=true;
 ({before,after:captureOrder(m).lines[0]});
 `,{m:{...flight,id:'denver'},quoted,clipped,tieredQuote,saved,scheduleLink,
  document:{...events,createElement:()=>({setAttribute(){}}),body:{append(){}}},window:events,
  boot:{id:'campaign',year:2027},phase:1,byId:new Map(),rows:[],records:{},drafts:{},
  weeks:Array(53).fill(0),date:String,money:String,name:()=> 'KRFX-FM',digital:()=>false,timing:()=> 'M-F 10a-3p',
  delta:()=>null,sum:(values:number[],fn:(n:number)=>number)=>values.reduce((s,n)=>s+fn(n),0)});
}
test('Denver flat rate schedules all twelve weeks for new and previously clipped lines',()=>{
 for(const saved of [false,true]){
  const {before,after}=schedule(false,saved);
  assert.equal(before.count,saved?30:0);
  assert.equal(before.limit,12);
  assert.equal(before.end,saved?quoted.quoteEnd:flight.end);
  assert.equal(after.end,quoted.quoteEnd);
  assert.equal(after.scheduleEnd,flight.end);
  assert.equal(Object.keys(after.weekly).length,12);
  assert.equal(after.total,1200000);
  const line={media:'Radio',...flight,program:'KRFX-FM',days:'M-F 10a-3p',rate:10000,
   quantity:30,impressions:159000,audience:5300} as OrderLine;
  assert.equal(projectBroadcastSchedule(line,flight,{dated:{},weekly:after.weekly}).line?.quantity,120);
 }
});
test('tiered prices retain their exact period and unrelated saved dates keep their scope',()=>{
 assert.deepEqual(quoteScheduleWindow(flight,tiered),clipped);
 assert.deepEqual(quoteScheduleWindow(flight,flat),flight);
 assert.deepEqual(editableQuoteWindow(flight,clipped,tiered),clipped);
 const shortened={...clipped,end:'2027-03-21'};
 assert.deepEqual(editableQuoteWindow(flight,shortened,flat),shortened);
 for(const saved of [false,true]){
  const {before,after}=schedule(true,saved);
  assert.equal(before.limit,3);
  assert.equal(after.scheduleEnd,quoted.quoteEnd);
  assert.equal(after.total,300000);
 }
});

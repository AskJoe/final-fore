import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

// Exercise the workspace's actual placement, checkbox and draft functions.
const scripts=['placements','view-state','schedule','order-history']
 .map(file=>readFileSync('app/campaign/region/'+file+'.js','utf8')).join('\n');
const campaign={id:'d4d1cf68-9534-4573-aa04-038badd64625',year:2027};
const market={id:'epic3-iowa-city-cedar-rapids',region:'Mid',start:'2027-03-08',end:'2027-05-30'};
const offer={station:'KWWL-TV',medium:'TV',program:'KWWL News at 10P Sunday',slot:'Su 10p-10:35p',
 key:'avail',index:129,researchRowId:'dated',sourceName:'KWWL Comscore Avails 11.17.26.xls',
 quoteStart:'2027-02-01',quoteEnd:'2027-05-30',rate:45000,quotedImpressionsPerSpot:11890,onKwwlSheet:true};
const reports=[11890,11660,25090].map((audience,i)=>({...offer,index:i,key:'report'+i,researchRowId:'trend'+i,
 sourceName:'KWWL Trender Report Share.xls',quoteStart:'',quoteEnd:'',invalidQuoteDates:true,
 quotedImpressionsPerSpot:audience,onKwwlSheet:false}));
const approval={quote_key:'avail',rate:22500,approved_rate:22500,note:'Requesting $225 to match market CPM. Confirmed.'};
const cards=[...reports,offer];
function exercise(code:string,overrides:Record<string,unknown>={}){
 const eventTarget={addEventListener(){}};
 return runInNewContext(scripts+'\n'+code,{
  document:{...eventTarget,createElement:()=>({setAttribute(){}}),body:{append(){}}},window:eventTarget,
  boot:campaign,m:{...market},cards,saved:[approval],phase:1,byId:new Map(),rows:[],records:{},
  money:String,date:String,digital:()=>false,name:()=>offer.program,timing:()=>offer.slot,
  delta:()=>null,sum:(list:number[],fn:(x:number)=>number)=>list.reduce((a,b)=>a+fn(b),0),
  ...overrides
 });
}
const setup=`
 initMarket(m);
 attachOffers(m,{cards,saved,digital:[],unquoted:[]});
 restoreChecks(m);
 const visible=offersFor(m),r=visible[0];
`;
test('KWWL keeps one dated offer, source notes, approval and checks without selecting an order',()=>{
 const data=exercise(setup+`
 const action=orderAction(r),count=scheduleRows(m).length;
 line(r).on=true;
 distribute(line(r),flightWeeks(r).slice(0,1),1);
 ({size:visible.length,action,count,details:facts(r),report:r.research[0],draft:captureOrder(m).lines[0]})
 `,{m:{...market,pendingChecks:new Set([JSON.stringify([market.id,'report2'])])},
  saved:[approval,{...approval,quote_key:'report0',note:'Earlier report note'}]});
 assert.equal(data.size,1);
 assert.equal(data.count,0);
 assert.match(data.action,/Add to order/);
 assert.equal(data.report.note,'Earlier report note');
 assert.equal(data.details.note,approval.note);
 assert.equal(data.details.decision,'Approved');
 assert.equal(data.details.quote,45000);
 assert.equal(data.details.submitted,11890);
 assert.equal(data.details.start,market.start);
 assert.equal(data.details.end,market.end);
 assert.equal(data.draft.start,offer.quoteStart);
 assert.equal(data.draft.end,offer.quoteEnd);
 assert.equal(data.draft.source,offer.researchRowId);
 assert.equal(data.draft.approval,offer.key);
 assert.equal(data.draft.rate,22500);
 assert.equal(data.draft.weekly[market.start],1);
});
test('KWWL uses the sheet list plus additional negotiated or annotated placements',()=>{
 const unlisted=[...reports,{...offer,onKwwlSheet:false}];
 assert.equal(exercise(setup+'visible.length',{cards:unlisted,saved:[]}),0);
 assert.equal(exercise(setup+'visible.length',{cards:unlisted}),1);
 assert.equal(exercise(setup+'visible.length',{cards:unlisted,saved:[{quote_key:'avail',note:'Hold'}]}),1);
 assert.equal(exercise(setup+'visible.length',{saved:[]}),1);
 assert.equal(exercise(setup+'visible.length',{cards:cards.map(c=>({...c,onKwwlSheet:undefined})),saved:[]}),1);
});
test('KWWL never assigns a report-only approval to a dated quote or guesses between offers',()=>{
 assert.equal(exercise(setup+'fieldRate(r)',{saved:[{...approval,quote_key:'report1'}]}),null);
 assert.equal(exercise(setup+'r.unavailable',{saved:[approval,{...approval,quote_key:'report1',rate:12000}]}),true);
 assert.equal(exercise(setup+'visible.length',{cards:[...cards,{...offer,key:'other',index:130}]}),5);
 assert.equal(exercise(setup+'visible.length',{cards:[...reports,{...offer,quoteEnd:'2027-04-30'}]}),4);
});
test('other markets, campaigns, stations and time slots are unaffected',()=>{
 for(const overrides of [{m:{...market,id:'another'}},{boot:{...campaign,id:'another'}},
  {cards:cards.map(c=>({...c,station:'KCRG'}))},{cards:[...reports,{...offer,slot:'Sa 10p-10:30p'}]}]){
  assert.equal(exercise(setup+'visible.length',overrides),4);
 }
});

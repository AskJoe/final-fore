import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {readWork,saveWork} from '../app/campaign/region/work-state';
import type {OrderRuntime} from '../lib/orders/runtime';
import type {Campaign} from '../app/campaign/region/data';

const scripts=['placements','view-state','schedule','order-history','autosave']
 .map(n=>readFileSync('app/campaign/region/'+n+'.js','utf8')).join('\n');
function workbook(){
 const events={addEventListener(){}};
 return runInNewContext(`const boot={id:'spring',year:2027},phase=1,byId=new Map(),rows=[],records={},drafts={};\n`+scripts+`
 const m={id:'market',title:'Example',region:'Mid',revision:7,ready:true,orderId:'order',
  changes:{},start:'2027-03-08',end:'2027-05-30'};
 initMarket(m);
 const r={id:'spot',key:'quote',sourceKey:'source',media:'TV',quote:20000,submitted:17900,
  station:'Station',show:'News',start:m.start,end:m.end};
 addOffer(m,r,true);
 const s=line(r);
 const calls=[],responses=[];
 sendRequest=async(url,payload)=>{
  calls.push({url,payload});
  return new Promise((resolve,reject)=>responses.push({resolve,reject}));
 };
 const tick=()=>new Promise(resolve=>setImmediate(resolve));
 const edit=n=>{s.on=true;s.edited=true;distribute(s,flightWeeks(r).slice(0,n),n);queueSchedule(m)};
 const reply=(revision,count)=>responses.shift().resolve({revision,placements:count?[{
  id:'server-id',rate:20000,total:count*20000,count,audience:17900,imps:17900*count,start:m.start,end:m.end}]:[]});
 const restore=work=>{loadWork(m,work);restoreChecks(m);restoreWork(m)};
 ({m,r,s,edit,reply,calls,responses,tick,flushWrites,saveJobs,queueSchedule,orderDirty,restore,
  considered,setConsidered,drafts,cacheNegotiation,records,captureOrder,changeSpots,
  moveWeek(){s.weeks[0]=0;s.weeks[11]=1;s.edited=true;queueSchedule(m)}});
 `,{document:{...events,createElement:()=>({setAttribute(){}}),body:{append(){}}},window:events,
  setImmediate,setTimeout,clearTimeout,URLSearchParams,$:()=>null,name:()=> 'News',digital:()=>false,
  timing:()=>'',money:String,delta:()=>null,sum:(a:number[],f:(n:number)=>number)=>a.reduce((s,n)=>s+f(n),0)});
}

test('coalesces 1 then 10 and preserves new dates during a slow save',async()=>{
 const w=workbook();
 w.edit(1);w.edit(10);w.flushWrites();
 assert.equal(w.calls.length,1);
 const first=w.calls[0].payload;
 assert.equal(first.revision,7);
 assert.equal(first.lines[0].total,200000);
 assert.equal(Object.keys(first.lines[0].weekly).length,10);
 w.moveWeek();w.flushWrites();
 assert.equal(w.calls.length,1);
 w.reply(8,10);await w.tick();
 const next=w.calls[1].payload;
 assert.equal(next.revision,8);
 assert.equal(next.lines[0].lineId,'server-id');
 assert.equal(next.lines[0].weekly['2027-05-24'],1);
 assert.equal(next.lines[0].weekly['2027-03-08'],undefined);
 w.reply(9,10);await w.tick();
 assert.equal(w.saveJobs.size,0);
 assert.equal(w.orderDirty(w.m),false);
});
test('removing a placement during its first save uses the acknowledged line ID',async()=>{
 const w=workbook();w.edit(3);w.flushWrites();
 w.s.on=false;w.queueSchedule(w.m);
 w.reply(8,3);await w.tick();
 assert.equal(w.calls[1].payload.removed.join(','),'server-id');
 assert.equal(w.calls[1].payload.lines.length,0);
 w.reply(9,0);await w.tick();
 assert.equal(w.r.restore,'server-id');
 assert.equal(w.orderDirty(w.m),false);
});
test('server errors retain edits, warn and never overwrite another revision',async()=>{
 const w=workbook();w.edit(11);w.flushWrites();
 w.responses.shift().reject(Error('Order changed'));await w.tick();
 assert.equal(w.m.revision,7);
 assert.equal(w.s.count,11);
 assert.equal(w.saveJobs.get('order:market').error,'Order changed');
 w.flushWrites();assert.equal(w.calls.length,1);
 w.flushWrites(true);assert.equal(w.calls[1].payload.revision,7);
 w.reply(8,11);await w.tick();
 assert.equal(w.saveJobs.size,0);
 w.m.locked=true;w.edit(9);w.flushWrites();assert.equal(w.calls.length,2);
});
test('restores shared checks and personal edits without adding lines or approving rates',async()=>{
 const w=workbook();
 w.restore([{quote_key:'quote',checked:true,version:3},
  {quote_key:'quote',checked:null,version:4,draft:{baseVersion:0,note:'proposal',value:'150',rateEdited:true}}]);
 assert.ok(w.considered.has('spot'));
 assert.equal(w.drafts.spot.note,'proposal');
 assert.equal(w.captureOrder(w.m).lines.length,0);
 assert.equal(w.records.spot,undefined);
 w.setConsidered(w.r,false);w.cacheNegotiation(w.r);w.flushWrites();
 assert.equal(w.calls[0].payload.checked,false);
 assert.equal(w.calls[0].payload.version,3);
 assert.equal(w.calls[1].payload.draft.value,'150');
 assert.equal(w.calls[1].payload.version,4);
 assert.equal(w.calls[1].payload.approve,undefined);
 w.responses.shift().resolve({version:4});w.responses.shift().resolve({version:5});await w.tick();
 assert.equal(w.saveJobs.size,0);
});
test('a server uncheck beats an old tab check and an older draft cannot replace a saved decision',()=>{
 const w=workbook();
 w.m.pendingChecks=new Set([JSON.stringify(['market','quote'])]);
 w.records.spot={version:2,rate:19000};
 w.restore([{quote_key:'quote',checked:false,version:9},{quote_key:'quote',checked:null,
  draft:{baseVersion:1,note:'outdated'},version:1}]);
 assert.equal(w.considered.size,0);assert.equal(w.drafts.spot,undefined);
});
test('private drafts are scoped to the authenticated user and updates require current version',async()=>{
 const c={id:'c',clientId:'client',year:2027,markets:[{id:'m'}]} as Campaign;
 const filters:Record<string,unknown>[]=[];
 const q={select(){return this},match(f:Record<string,unknown>){filters.push(f);return this},
  in(k:string,v:string[]){filters.push({[k]:v});return this},order(){return this},
  range:async()=>({data:[]}),update(){return this},maybeSingle:async()=>({data:null})};
 const ctx={user:{id:'actor'},admin:{from:()=>q}} as unknown as OrderRuntime;
 await readWork(ctx,c,'m');
 assert.deepEqual(filters[1],{owner_key:['shared','actor']});
 const action={kind:'draft',market:'m',key:'quote',draft:null,version:2};
 await assert.rejects(saveWork(ctx,c,action,new AbortController().signal),/changed in another tab/);
 assert.deepEqual(filters[2],{campaign_id:'c',client_id:'client',market_id:'m',year:2027,owner_key:'actor',quote_key:'quote',version:2});
 await assert.rejects(saveWork(ctx,c,{...action,owner_key:'other'},new AbortController().signal),/draft fields/);
});

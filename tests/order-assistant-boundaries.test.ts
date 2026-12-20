import assert from 'node:assert/strict';
import test from 'node:test';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js';
import {createMarketMcpServer} from '../lib/order-assistant/tools';
import {MarketOrderAssistant} from '../lib/order-assistant/service';
import type {OrderRuntime} from '../lib/orders/runtime';
import type {OrderDocument,OrderLine} from '../lib/orders/store';

test('assistant writes allow proposals, draft rationale, and the existing UI-approved application',async()=>{
 const server=createMarketMcpServer(null),client=new Client({name:'permissions-check',version:'1'});
 const [a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(b);await client.connect(a);
 try{
  const tools=(await client.listTools()).tools;
  assert.deepEqual(tools.filter(t=>!t.annotations?.readOnlyHint).map(t=>t.name).sort(),
   ['apply_market_order_changes','prepare_market_order_changes','save_frankie_order_rationale']);
  assert.equal(tools.find(t=>t.name==='compare_frankie_proposed_order')?.annotations?.readOnlyHint,true);
  assert.deepEqual(tools.find(t=>t.name==='apply_market_order_changes')?._meta?.ui,{visibility:['app']});
  assert.equal(tools.some(t=>t.name==='set_market_shortlist'),false);
  assert.equal((await client.callTool({name:'set_market_shortlist',arguments:{}})).isError,true);
 }finally{await client.close();await server.close();}
});
test('review rejects another context even on the same order',async()=>{
 const service=Object.assign(Object.create(MarketOrderAssistant.prototype),{
  scoped:async()=>({order:{id:'same-order'}}),proposalForOrder:async()=>({contextId:'other-chat'})
 });
 await assert.rejects(service.proposal('this-chat','proposal'),/different conversation/);
});

import {checkLaunchConnection} from '../lib/order-assistant/launch';
test('missing and cross-environment connections fail before launch',()=>{
 const local='http://127.0.0.1:3187';
 assert.throws(()=>checkLaunchConnection(local,local,undefined,'plugin'),/not configured/);
 assert.throws(()=>checkLaunchConnection(local,local,'oauth',undefined),/not configured/);
 assert.throws(()=>checkLaunchConnection(local,'https://example.org','oauth','plugin'),/another app environment/);
 assert.doesNotThrow(()=>checkLaunchConnection(local,local,'oauth','plugin'));
});

test('saving a Frankie rationale uses only the proposed-order workspace and rejects stale or unrelated writes',async()=>{
 const campaignId='d4d1cf68-9534-4573-aa04-038badd64625',marketId='epic3-boise';
 const id='95a97bb0-9494-478f-b4ce-d28f8f273139';
 const line:OrderLine={id:'test-news',media:'TV',marketId,station:'KTVB',program:'5 PM News',start:'2027-03-08',end:'2027-05-30',
  days:'M-F',format:':30',quantity:10,rate:10000,amount:null,impressions:50000,noCharge:false,notes:''};
 const shipping:OrderDocument={number:'',date:'',clientName:'Example',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',
  notes:'',start:line.start,end:line.end,lines:[line]};
 const current={id,clientId:'epic3',year:2027,workflow:'broadcast',originKey:'broadcast|epic3|2027|market|epic3-boise',
  marketIds:[marketId],revision:5,document:shipping};
 let stored={revision:2,sourceRevision:5,document:{...shipping,lines:[{...line,quantity:12,rate:9000,impressions:60000}]}};
 const writes:string[]=[];
 const runtime={
  user:{id:'test-user'},orders:{readOrder:async()=>current},
  share:{directory:async()=>({data:{clients:[{id:'epic3',marketIds:[marketId]}]}})},
  directoryStore:{get:async()=>({payload:{workflow:'broadcast',clientId:'epic3',year:2027,markets:[{marketId}]}})},
  admin:{
   async rpc(name:string,scope:{p_client:string;p_market:string}){
    assert.equal(name,'ff_broadcast_slot_catalog');
    assert.deepEqual(scope,{p_client:current.clientId,p_market:marketId});
    return {data:null,error:null};
   },
   from(table:string){
    let patch:object|undefined;
    return {select(){return this;},eq(){return this;},update(data:object){patch=data;return this;},async maybeSingle(){
     if(patch){writes.push(table);stored={...stored,...patch};}
     return {data:table==='ff_order_drafts'?{id}:stored,error:null};
    }};
   },
  },
 } as unknown as OrderRuntime;
 const server=createMarketMcpServer(new MarketOrderAssistant(runtime));
 const client=new Client({name:'draft-rationale-check',version:'1'});
 const [a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(b);await client.connect(a);
 try{
  const base={campaignId,marketId,scope:'TV'};
  const read=await client.callTool({name:'compare_frankie_proposed_order',arguments:base});
  assert.equal(read.isError,undefined);
  const {comparison}=read.structuredContent as {comparison:{metrics:{key:string,current:number,proposed:number,index:number}[]}};
  assert.deepEqual(comparison.metrics.find(item=>item.key==='impressions'),{key:'impressions',current:50000,proposed:60000,index:120});
  assert.deepEqual(writes,[]);
  const args={...base,currentRevision:5,draftRevision:2,rationale:{
   summary:'Gain impressions',reasons:[{title:'More spots',detail:'Twelve instead of ten'}],verification:['Confirm inventory'],
  }};
  const result=await client.callTool({name:'save_frankie_order_rationale',arguments:args});
  assert.equal(result.isError,undefined);
  assert.equal((result.structuredContent as {draftRevision:number}).draftRevision,3);
  assert.deepEqual(writes,['ff_frankie_working_orders']);
  assert.equal(current.revision,5);
  assert.equal(current.document.lines[0].quantity,10);
  const reread=await client.callTool({name:'compare_frankie_proposed_order',arguments:base});
  assert.equal((reread.structuredContent as {rationale:{summary:string}}).rationale.summary,'Gain impressions');
  assert.equal((await client.callTool({name:'save_frankie_order_rationale',arguments:args})).isError,true);
  assert.equal((await client.callTool({name:'save_frankie_order_rationale',arguments:{...args,marketId:'unrelated'}})).isError,true);
  assert.deepEqual(writes,['ff_frankie_working_orders']);
 }finally{await client.close();await server.close();}
});

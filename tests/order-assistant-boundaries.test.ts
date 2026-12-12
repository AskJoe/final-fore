import assert from 'node:assert/strict';
import test from 'node:test';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js';
import {createMarketMcpServer} from '../lib/order-assistant/tools';
import {MarketOrderAssistant} from '../lib/order-assistant/service';

test('the only assistant writes are a placement proposal and UI-approved application',async()=>{
 const server=createMarketMcpServer(null),client=new Client({name:'permissions-check',version:'1'});
 const [a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(b);await client.connect(a);
 try{
  const tools=(await client.listTools()).tools;
  assert.deepEqual(tools.filter(t=>!t.annotations?.readOnlyHint).map(t=>t.name).sort(),
   ['apply_market_order_changes','prepare_market_order_changes']);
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

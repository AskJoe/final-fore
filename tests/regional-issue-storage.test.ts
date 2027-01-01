import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Conflict} from '../lib/domain/types';
import {orderStore} from '../lib/orders/store';
import {officialClientDocument} from '../lib/orders/client-issue';

test('market editor requests the regional response for revisions, issues and downloads',async()=>{
  const source=readFileSync('app/campaign/region/order-history.js','utf8');
  const command=runInNewContext(source+'\norderCommand',{
    crypto,fetch:async(url:string,init:RequestInit)=>Response.json({url,body:JSON.parse(String(init.body))}),
    Response,document:{addEventListener(){}},window:{addEventListener(){}},
  });
  for(const action of ['createRevision','finalizeOrder','recordDownload','recordSend']){
    const {url,body}=await command({orderId:'order',revision:42},action);
    assert.equal(url,'/api/orders?view=regional');
    assert.equal(body.action,action);
    assert.equal(body.expectedRevision,42);
    assert.equal(body.id,'order');
  }
});

test('regional issue operations keep revision guards and unsent reissue checks without event snapshots',async()=>{
  const issue={id:'current',number:'27-EXAMPLE',revision:41,sent:false};
  const current={revision:42,document:{number:issue.number,lines:[]},issues:[issue],currentIssue:null,removed:[]};
  const db={rpc:async(name:string,args:Record<string,unknown>)=>{
    if(name==='ff_orders_detail')return {data:{...current,history:[{type:'saved'}]},error:null};
    if(name==='ff_orders_regional_detail')return {data:current,error:null};
    assert.equal(name,'ff_orders_command');
    assert.equal(args.p_regional,true);
    assert.equal(args.p_actor_id,'buyer');
    const input=args.p_input as {expectedRevision:number};
    if(input.expectedRevision!==42)return {data:null,error:{code:'PT409',message:'stale'}};
    return {data:current,error:null};
  }} as unknown as Pick<SupabaseClient,'rpc'>;
  const store=orderStore(db);
  const snapshot=await store.readRegionalOrder('order');
  assert.ok(snapshot);
  assert.equal('history' in snapshot,false);
  const fields={base:issue.number,version:1,reissueId:issue.id};
  assert.equal(officialClientDocument(snapshot,fields).number,issue.number);
  assert.throws(()=>officialClientDocument({...snapshot,issues:[{...snapshot.issues[0],sent:true}]},fields));
  for(const action of ['createRevision','saveOrder','finalizeOrder','recordDownload','recordSend'] as const){
    const result=await store.regionalCommand('buyer',action,{id:'order',expectedRevision:42});
    assert.equal('history' in result,false);
    await assert.rejects(store.regionalCommand('buyer',action,{id:'order',expectedRevision:40}),Conflict);
  }
  assert.equal((await store.readOrder('order'))?.history.length,1);
});

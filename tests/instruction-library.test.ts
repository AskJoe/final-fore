import assert from 'node:assert/strict';
import {test} from 'node:test';
import {clientSettingsSchema,emptyClientSettings} from '../lib/instruction-library/model';
import {instructionLibrary,publishedLibrary} from '../lib/instruction-library/store';
import {resolveBuyingPolicy} from '../lib/orders/order-policy';

const fieldId='606ab34f-95e1-4394-bfa3-f2715fdc1dcc';
test('client fields validate types without accepting quote or pricing overrides',()=>{
  const choice={id:fieldId,label:'Review contact',type:'choice',choices:['Regional buyer','Media lead'],value:'Media lead'};
  assert.equal(clientSettingsSchema.safeParse({...emptyClientSettings,extraFields:[choice]}).success,true);
  assert.equal(clientSettingsSchema.safeParse({...emptyClientSettings,extraFields:[{...choice,value:'Unknown'}]}).success,false);
  assert.equal(clientSettingsSchema.safeParse({...emptyClientSettings,extraFields:[choice,{...choice,id:crypto.randomUUID()}]}).success,false);
  assert.equal(clientSettingsSchema.safeParse({...emptyClientSettings,rate:47500}).success,false);
});
test('market rules override only corresponding client defaults and custom fields stay guidance',()=>{
  const client={...emptyClientSettings,audience:'Adults 35–64',minimumRadioMinutes:60,minimumRadioSpotsPerWeek:5,
    extraFields:[{id:fieldId,label:'Minimum rate',type:'number' as const,value:475}]};
  const {effective,sources}=resolveBuyingPolicy(client,{minimumRadioSpotsPerWeek:8});
  assert.deepEqual(effective,{audience:'Adults 35–64',minimumRadioMinutes:60,minimumRadioSpotsPerWeek:8});
  assert.equal(sources.minimumRadioSpotsPerWeek,'verified market policy');
  assert.equal(sources.minimumRadioMinutes,'published client defaults');
});
test('library writes validate before RPC and send no editor text on Publish',async()=>{
  const calls:unknown[]=[];
  const db={rpc:async(name:string,args:unknown)=>{calls.push([name,args]);return {data:2,error:null};}};
  const library=instructionLibrary(db as never,'editor');
  await assert.rejects(library.change({action:'save',id:'client:a',expectedRevision:1,content:{rate:475}}));
  assert.deepEqual(calls,[]);
  await library.change({action:'publish',id:'client:a',expectedRevision:1});
  assert.deepEqual(calls,[['ff_library_write',{
    p_actor:'editor',p_id:'client:a',p_action:'publish',p_expected:1,p_content:null,p_from:null,
  }]]);
});
test('published order context rejects a profile for a different client',async()=>{
  const db={rpc:async()=>({data:{versions:{},instructions:[],client:{id:'client:other',revision:1,content:emptyClientSettings}},error:null})};
  await assert.rejects(publishedLibrary(db as never,'this-client'),/could not be verified/);
});

test('Frankie reads published guidance for its saved market revision and rejects a changed publication',async()=>{
  const {MarketOrderAssistant}=await import('../lib/order-assistant/service');
  const id='60cddb8a-b85d-4152-91c1-4b15ca450a10';
  const marketId='fixture-market';
  const context={id:'context',clientId:'fixture',marketId,year:2027,editSection:'broadcast'};
  const order={id,clientId:'fixture',marketIds:[marketId],revision:7,document:{lines:[]}};
  const version={'instruction:order-context':2,'client:fixture':3};
  let libraryVersion=version;
  const response=(data:unknown)=>({data,error:null});
  const admin={
    rpc:async(name:string)=>{
      if(name==='ff_order_state_command')return response({revision:0,viewRevision:0,view:null,shortlist:{}});
      if(name==='ff_order_assistant_versions')return response({library:version});
      assert.equal(name,'ff_library_published');
      return response({versions:libraryVersion,instructions:[{id:'instruction:order-context',revision:2,
        content:{title:'Order context',type:'connector',body:'Use the published settings.',retired:false}}],
        client:{id:'client:fixture',revision:3,content:{...emptyClientSettings,minimumRadioSpotsPerWeek:5}}});
    },
    from(table:string){
      assert.equal(table,'ff_verified_order_inputs');
      return {select(){return this;},eq(){return this;},order(){return this;},range:async()=>response([])};
    },
  };
  const service=new MarketOrderAssistant({
    admin,user:{id:'member'},orders:{readOrder:async()=>order},
    share:{directory:async()=>({data:{clients:[{id:'fixture',marketIds:[marketId]}]}})},
  } as never);
  Object.assign(service,{scoped:async()=>({context,order})});
  const current=await service.read(context.id);
  assert.equal(current.order.revision,7);
  assert.equal(current.effectiveBuyingPolicy.minimumRadioSpotsPerWeek,5);
  assert.equal(current.instructionLibrary.instructions[0].content.title,'Order context');
  assert.deepEqual(current.stamp.sources.database.library,version);
  libraryVersion={...version,'client:fixture':4};
  await assert.rejects(service.read(context.id),/Published instructions changed/);
});

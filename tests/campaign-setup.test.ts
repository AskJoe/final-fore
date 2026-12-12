import test from 'node:test';
import assert from 'node:assert/strict';
import {prepare,empty} from '../app/campaigns/setup';
import {MemoryStore} from './memory-store';
import {Service} from '../lib/service';

const input={...empty,name:'Spring renewal',clientId:'epic3',year:'2027'};
test('setup starts empty and rejects missing or invalid details',()=>{
 assert.ok(Object.values(empty).every(v=>v===''));
 for(const change of [{name:'  '},{clientId:''},{year:''},{budget:'1,2'},{budget:'-5'},{budget:'123.987'},
 {start:'2026-05-10'},{end:'2027-02-29'},{start:'2027-03-10',end:'2027-03-09'}]){
  assert.throws(()=>prepare({...input,...change}));
 }
});
test('review and creation preserve optional budgets and distinct plans for the same client',async()=>{
 const db=new MemoryStore(),service=new Service(db);
 const draft=prepare(input);
 assert.equal(draft.budget,null);
 assert.equal((await db.list('campaign')).length,0);
 const first=await service.post('campaign',draft);
 const second=await service.post('campaign',prepare({...input,name:'Fall',budget:'$1,234.56',start:'2027-09-01',end:'2027-09-30'}));
 assert.notEqual(first.details.id,second.details.id);
 assert.equal(second.details.budget,123456);
 const saved=await service.get('campaign',new URLSearchParams({id:first.details.id}));
 assert.equal(saved.details.name,input.name);
 assert.equal(saved.details.budget,null);
 assert.ok(saved.details.markets.every((m:{override:number|null})=>m.override===null));
 assert.equal((await db.list('campaign')).length,2);
});

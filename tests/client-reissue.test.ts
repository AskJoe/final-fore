import assert from 'node:assert/strict';
import {test} from 'node:test';
import {officialClientDocument} from '../lib/orders/client-issue';
import {clientVersionNumber,proposedNumber,unsentCopy} from '../lib/orders/client-version';
import type {OrderDetail} from '../lib/orders/store';

const base='27-EXAMPLE';
const first={id:'one',number:base,revision:3,sent:false};
const current={...first,id:'two',revision:5};
function edited(issues=[first],number=base){
  return {revision:6,document:{number},currentIssue:null,issues} as unknown as OrderDetail;
}
test('an explicit unsent correction keeps the original number and leaves history intact',()=>{
  const draft=edited();
  const before=structuredClone(draft);
  assert.equal(officialClientDocument(draft,{base,version:1,reissueId:first.id}).number,base);
  assert.deepEqual(draft,before);
  assert.throws(()=>officialClientDocument(draft,{base,version:1}));
  assert.equal(officialClientDocument(draft,proposedNumber(draft)).number,base+'-V2');
});
test('only the latest unsent copy can be reissued, regardless of history sort order',()=>{
  for(const issues of [[first,current],[current,first]]){
    assert.equal(unsentCopy(issues,base)?.id,current.id);
    assert.equal(officialClientDocument(edited(issues),{base,version:1,reissueId:current.id}).number,base);
    assert.throws(()=>officialClientDocument(edited(issues),{base,version:1,reissueId:first.id}));
  }
  const next={...current,number:clientVersionNumber(base,2)};
  const draft=edited([first,next],next.number);
  assert.equal(officialClientDocument(draft,{base,version:2,reissueId:next.id}).number,next.number);
  assert.throws(()=>officialClientDocument(draft,{base,version:1,reissueId:first.id}));
  assert.throws(()=>officialClientDocument(draft,{base,version:1,reissueId:next.id}));
});
test('sent copies, locked issues and unrelated order numbers cannot be reused',()=>{
  for(const draft of [edited([{...first,sent:true}]),edited([{...first,sent:true},current]),
    edited([first],'27-OTHER'),edited([])]){
    assert.throws(()=>officialClientDocument(draft,{base,version:1,reissueId:draft.issues.at(-1)?.id??'one'}));
  }
  const locked=edited();
  locked.currentIssue=locked.issues[0];
  assert.throws(()=>officialClientDocument(locked,{base,version:1,reissueId:first.id}));
  assert.throws(()=>officialClientDocument(edited(),{base,version:2,reissueId:first.id}));
});

import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {Conflict,InputError} from '../lib/domain/types';
import {StorageError} from '../lib/store';
import {approvedPdf,downloadTarget,importedIssue,recordPdfApproval,reviewTarget,verifyIssuedFile} from '../lib/orders/approved-pdf';
import type {OrderRuntime} from '../lib/orders/runtime';

const bytes=Buffer.from('%PDF-reviewed');
const sha256=createHash('sha256').update(bytes).digest('hex');
const issue={id:'current',number:'27-EXAMPLE',revision:9,issuedAt:'2027-01-01',templateVersion:'v2',
  sha256,bytes:bytes.length,downloaded:true,sent:false};
const order={marketIds:['test'],clientId:'client',year:2027,originKey:'broadcast|client|2027|market|test',
  revision:9,currentIssue:issue};
const target={issueId:issue.id,expectedRevision:issue.revision,sha256};
const receipt={order_id:'order',issue_id:issue.id,number:issue.number,revision:9,approved_at:'2027-01-02',
  reviewer_id:'reviewer',sha256};
const summary={issueId:issue.id,number:issue.number,revision:9,at:receipt.approved_at,sha256};

test('approve only the reviewed file for the current market issuance even when a V1 number is reused',()=>{
  const before=structuredClone(order);
  assert.deepEqual(reviewTarget(order,target),issue);
  assert.equal(reviewTarget({...order,currentIssue:{...issue,sent:true}},target).sent,true);
  assert.throws(()=>reviewTarget({...order,originKey:'supplier'},target),InputError);
  assert.throws(()=>reviewTarget({...order,currentIssue:null},target),Conflict);
  assert.throws(()=>reviewTarget({...order,revision:10},target),Conflict);
  assert.throws(()=>reviewTarget(order,{...target,issueId:'older-same-number'}),Conflict);
  assert.throws(()=>reviewTarget(order,{...target,sha256:'0'.repeat(64)}),Conflict);
  assert.deepEqual(order,before);
});

test('approved download verifies the original bytes, issue, revision, checksum and number',()=>{
  verifyIssuedFile(issue,bytes,summary);
  verifyIssuedFile(issue,bytes); // Ordinary history is still accessible before approval.
  assert.throws(()=>verifyIssuedFile(issue,bytes,null),Conflict);
  for(const changed of [{issueId:'older'},{number:'27-EXAMPLE-V2'},{revision:10},{sha256:'0'.repeat(64)}])
    assert.throws(()=>verifyIssuedFile(issue,bytes,{...summary,...changed}),Conflict);
  assert.throws(()=>verifyIssuedFile(issue,Buffer.from('%PDF-replaced'),summary),StorageError);
  assert.throws(()=>verifyIssuedFile(issue,bytes.subarray(1),summary),StorageError);
});

test('approval uses the authenticated reviewer, reports stale writes and never returns private reviewer data',async()=>{
  const ctx={user:{id:'reviewer'},admin:{async rpc(name:string,params:unknown){
    assert.equal(name,'ff_approve_order_pdf');
    assert.deepEqual(params,{p_order:'order',p_issue:issue.id,p_revision:9,p_sha256:sha256,p_actor:'reviewer'});
    return {data:receipt,error:null};
  }}} as unknown as OrderRuntime;
  assert.deepEqual(await recordPdfApproval(ctx,'order',issue),summary);
  const stale={user:ctx.user,admin:{async rpc(){return {error:{code:'PT409'}}}}} as unknown as OrderRuntime;
  await assert.rejects(recordPdfApproval(stale,'order',issue),Conflict);
});

test('the approval read stays pinned to a previously approved issue through later drafts',async()=>{
  const filters:Record<string,string>={};
  const admin={from(table:string){
    assert.equal(table,'ff_order_pdf_approvals');
    return {
      select(){return this},
      eq(field:string,value:string){filters[field]=value;return this},
      order(key:string,opt:unknown){assert.equal(key,'revision');assert.deepEqual(opt,{ascending:false});return this},
      limit(count:number){assert.equal(count,1);return this},
      async maybeSingle(){return {data:filters.order_id==='order'&&(!filters.issue_id||filters.issue_id===issue.id)?receipt:null}},
    };
  }} as unknown as OrderRuntime['admin'];
  assert.equal(await approvedPdf(admin,'other-order'),null);
  assert.deepEqual(await approvedPdf(admin,'order'),summary);
  assert.equal(await approvedPdf(admin,'order','unapproved'),null);
  assert.deepEqual(await approvedPdf(admin,'order',issue.id),summary);
});

const corrected=Buffer.from('%PDF-verified-review-copy');
const correctedHash=createHash('sha256').update(corrected).digest('hex');
const manifest={issued_sha256:issue.sha256,sha256:correctedHash,bytes:corrected.length};
const approvedCopy={...summary,sha256:correctedHash};
function importStore(entry:typeof manifest|null){
  const filters:Record<string,string>={};
  return {from(table:string){
    assert.equal(table,'ff_order_pdf_imports');
    return {select(){return this},eq(k:string,v:string){filters[k]=v;return this},
      async maybeSingle(){return {data:filters.order_id==='order'&&filters.issue_id===issue.id?entry:null}}};
  }} as unknown as OrderRuntime['admin'];
}
test('history, preview and approved download use the exact reviewed bytes without changing issuance',async()=>{
  const before=structuredClone(issue);
  for(const requireApproval of [true,false]){
    const target=await downloadTarget(importStore(manifest),'order',issue,approvedCopy,requireApproval);
    assert.equal(target.storageKey,'order/approved/current/'+correctedHash+'.pdf');
    assert.equal(target.number,issue.number);
    assert.equal(target.revision,issue.revision);
    verifyIssuedFile(target,corrected,approvedCopy);
    assert.throws(()=>verifyIssuedFile(target,bytes,approvedCopy),StorageError);
    assert.throws(()=>verifyIssuedFile(target,Buffer.alloc(corrected.length),approvedCopy),StorageError);
    assert.deepEqual(issue,before);
  }
});
test('an authorized upload alone is not approval and a wrong file cannot replace an issued PDF',async()=>{
  const admin=importStore(manifest);
  assert.equal(await downloadTarget(admin,'order',issue,null,false),issue);
  assert.equal(await downloadTarget(admin,'order',issue,summary,true),issue);
  await assert.rejects(downloadTarget(admin,'order',issue,null,true),Conflict);
  await assert.rejects(downloadTarget(admin,'other',issue,approvedCopy,true),Conflict);
  await assert.rejects(downloadTarget(importStore(null),'order',issue,approvedCopy,false),Conflict);
  await assert.rejects(downloadTarget(admin,'order',{...issue,revision:10},approvedCopy,false),Conflict);
  assert.throws(()=>importedIssue('order',issue,manifest,issue.sha256),Conflict);
  assert.throws(()=>importedIssue('order',issue,{...manifest,issued_sha256:correctedHash},correctedHash),Conflict);
});

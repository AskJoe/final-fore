import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {Conflict,InputError} from '../lib/domain/types';
import {StorageError} from '../lib/store';
import {approvedPdf,recordPdfApproval,reviewTarget,verifyIssuedFile} from '../lib/orders/approved-pdf';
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

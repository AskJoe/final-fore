import assert from 'node:assert/strict';
import {test} from 'node:test';
import {clientVersionNumber,clientPdfFilename,clientPreviewHeader,proposedNumber,workingNumber} from '../lib/orders/client-version';

const order={id:'9f4b47e3-0000-4000-9000-000000000000',year:2027,
  document:{number:'DRAFT-27-9F4B47E3'},issues:[]};
test('preview and autosave keep the current number, first Finalize & Download removes Draft without a suffix',()=>{
  const initial=structuredClone(order);
  for(let i=0;i<3;i++){
    assert.equal(workingNumber(order),'DRAFT-27-9F4B47E3');
    assert.deepEqual(proposedNumber(order),{base:'27-9F4B47E3',version:1});
  }
  assert.deepEqual(order,initial);
  assert.deepEqual(proposedNumber({...order,document:{number:''}}),proposedNumber(order));
  const first=clientVersionNumber(order.document.number,1);
  assert.equal(first,'27-9F4B47E3');
  assert.equal(clientPdfFilename(first),'27-9F4B47E3.pdf');
  assert.throws(()=>clientVersionNumber('draft-',1));
  assert.throws(()=>clientVersionNumber('ABC',1.5));
  assert.throws(()=>clientVersionNumber('ABC-V2',3));
});

test('reprinting with the current template retains the issued version and original Eastern date',()=>{
  const currentIssue={number:'27-9F4B47E3-V2',revision:4,issuedAt:'2026-12-31T01:00:00Z'};
  const saved={...order,document:{date:'',number:currentIssue.number},issues:[currentIssue],currentIssue};
  const before=structuredClone(saved);
  assert.deepEqual(clientPreviewHeader(saved),{number:currentIssue.number,date:'2026-12-30'});
  assert.equal(clientPreviewHeader({...saved,document:{...saved.document,date:'2026-12-16'}}).date,'2026-12-16');
  assert.deepEqual(clientPreviewHeader({...saved,currentIssue:null}),saved.document);
  assert.deepEqual(saved,before);
  assert.equal(proposedNumber(saved).version,3);
});

test('next official downloads suggest V2 and V3 independently of sends and internal saves, with editable overrides',()=>{
  const first={number:'27-9F4B47E3',revision:16,sent:false};
  const second={number:'27-9F4B47E3-V2',revision:43,sent:false};
  for(const sent of [true,false]){
    const editing={...order,document:{number:first.number},issues:[{...first,sent}]};
    assert.equal(workingNumber(editing),first.number);
    assert.equal(proposedNumber(editing).version,2);
    assert.equal(workingNumber({...order,issues:[second,first]}),second.number);
    const next={...editing,document:{number:second.number},issues:[first,second]};
    assert.equal(workingNumber(next),second.number);
    assert.deepEqual(proposedNumber(next),{base:first.number,version:3});
    assert.equal(clientPdfFilename(clientVersionNumber(first.number,3)),'27-9F4B47E3-V3.pdf');
    assert.deepEqual(proposedNumber({...next,document:{number:'CUSTOM-V9'}}),{base:'CUSTOM',version:9});
  }
});

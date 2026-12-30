import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedPlan,workbookDraft} from '../app/campaign/region/workbook-drafts';
import {cleanOrderDocument,validateOrderForIssue,type RegionalOrder} from '../lib/orders/store';

const market='epic3-example';
const order={id:'a',marketIds:[market],clientId:'epic3',workflow:'broadcast',revision:2,year:2027,
 document:cleanOrderDocument({start:'2027-03-08',end:'2027-03-28',lines:[
  {id:'old',marketId:market,media:'Digital',program:'Display',amount:10000},
  {id:'tv',marketId:market,media:'TV',program:'News',quantity:2,rate:5000},
 ]},{marketIds:[market],workflow:'broadcast'})} as RegionalOrder;
const plan={orderId:'a',market,revision:2,tab:'Example',gid:1,cap:200,digitalTotal:100,
 remove:['old'],broadcast:[],digital:[{row:25,station:'Test',program:'Display',total:100,
 fee:13.04,cpm:5,impressions:17392,start:'2027-03-08',end:'2027-03-28',days:'M-Su',terms:'Planning',format:'Display'}]};
test('reviewed draft rows require matching content, revision, scope and budget',()=>{
 assert.throws(()=>reviewedPlan(plan,'epic3-austin'),/reviewed December/);
 assert.throws(()=>workbookDraft(order,{...plan,revision:1},20000),/changed/);
 assert.throws(()=>workbookDraft(order,{...plan,remove:['tv']},20000),/reviewed workbook/);
 assert.throws(()=>workbookDraft(order,{...plan,cap:199},19900),/budget/);
 assert.throws(()=>workbookDraft(order,{...plan,digital:[{...plan.digital[0],fee:15}]},20000),/fee or delivery/);
});
test('digital import keeps existing broadcast data and cannot be issued as verified',()=>{
 const doc=workbookDraft(order,plan,20000);
 assert.equal(doc.lines[0],order.document.lines[1]);
 assert.equal(doc.lines[1].amount,8696);
 assert.throws(()=>validateOrderForIssue({...doc,number:'O1',date:'2026-12-30',clientName:'Client',vendor:'Vendor',
  buyer:'Buyer',buyerEmail:'buyer@example.com',billing:'Billing',terms:'Terms'}),/workbook draft/);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hostedMarket,pilotCampaign,campaignTabs} from '../app/campaign/workbook/hosted';
import {marketOrderKey} from '../lib/orders/market-order';
import type {OrderDocument} from '../lib/orders/store';

const plan={id:pilotCampaign,year:2027,workflow:'broadcast',clientId:'epic3',name:'Test',markets:[
 {marketId:'b',region:'Mid',override:null,sharedBudgetMarketId:'a'},
 {marketId:'a',region:'Mid',override:1000,channels:{r3:100}}
]};
function draft(id:string){
 return {id:'order-'+id,revision:1,year:2027,workflow:'broadcast' as const,clientId:'epic3',
  marketIds:[id],originKey:marketOrderKey('epic3',2027,id),document:{lines:[]} as unknown as OrderDocument};
}
test('both tabs use their own drafts and count shared funds once',()=>{
 const markets=campaignTabs(plan).map(t=>hostedMarket(plan,draft(t.id)));
 assert.deepEqual(markets.map(m=>m.order),['order-a','order-b']);
 assert.equal(markets[1].sharedWith,'a');
 assert.equal(markets.reduce((n,m)=>n+m.available,0),900);
});
test('reject unrelated drafts, mismatched keys and cross-market lines',()=>{
 assert.throws(()=>hostedMarket(plan,draft('c')));
 assert.throws(()=>hostedMarket(plan,{...draft('b'),originKey:draft('a').originKey}));
 assert.throws(()=>hostedMarket(plan,{...draft('a'),document:{lines:[{marketId:'b'}]} as OrderDocument}));
});

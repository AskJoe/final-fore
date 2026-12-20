import assert from 'node:assert/strict';
import test from 'node:test';
import { CampaignPlanner } from '../lib/order-assistant/campaign-service';
import { chatgptCampaignUrl } from '../lib/order-assistant/launch';
import type { OrderRuntime } from '../lib/orders/runtime';
import { orderNegotiations } from '../lib/orders/negotiations';
import type { OrderDocument, OrderLine } from '../lib/orders/store';

const line: OrderLine = {
  id:'placement',media:'TV',marketId:'austin',station:'KVUE-ABC',program:'Saturday News at 6P',
  format:':30',days:'Sa',start:'2027-03-01',end:'2027-04-01',rate:31500,quantity:8,amount:null,
  impressions:160000,noCharge:false,notes:'',
};
const document: OrderDocument = {
  number:'',date:'',clientName:'',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',notes:'',
  start:line.start,end:line.end,lines:[line],
};
const history = [{
  media:'TV' as const,station:'KVUE',program:line.program,days:'Sa',format:':30',rate:22500,cpmCents:858,
  schedule:{startMinute:1080,endMinute:1110,days:[5]},source:'Verified 2026 order',
}];

test('saved order negotiations use the comparable paid rate and recalculate from each saved revision',()=>{
  const [negotiation]=orderNegotiations(document,history);
  assert.equal(negotiation.rate,31500);
  assert.equal(negotiation.priorRate,22500);
  assert.equal(negotiation.difference,9000);
  assert.equal(negotiation.cpm,1575);
  assert.equal(negotiation.priorCpm,858);
  assert.equal(negotiation.priorSource,'Verified 2026 order');
  assert.equal(negotiation.spots,8);
  for (const changed of [
    {...line, rate:22500}, {...line, days:'Sa/Su'}, {...line, format:':15'},
    {...line, amount:10000}, {...line, rateApproval:{rate:31500,recordId:'approval',originalRate:40000}},
  ]) {
    assert.deepEqual(orderNegotiations({...document,lines:[changed]},history),[]);
  }
  assert.deepEqual(orderNegotiations({...document,lines:[]},history),[]);
  assert.deepEqual(orderNegotiations(document,[...history,{...history[0],rate:23000}]),[]);
});

const planner = new CampaignPlanner({
  directoryStore:{list:async()=>[{version:12,payload:{
    id:'campaign',name:'Example 2027',workflow:'broadcast',clientId:'client',year:2027,markets:[
      {marketId:'austin',name:'Austin',region:'South'},
      {marketId:'dallas',name:'Dallas',region:'South'},
      {marketId:'denver',name:'Denver',region:'Mid'},
      {marketId:'unassigned',name:'Unavailable market',region:'Mid'},
    ],
  }}]},
  share:{directory:async()=>({data:{clients:[{id:'client',marketIds:['austin','dallas','denver']}]}})},
} as unknown as OrderRuntime);

test('Frankie launch leaves campaign regions open, selects a region, or starts in the requested market',async()=>{
  const campaignId='campaign';
  const campaign=await planner.picker({scope:{campaignId}});
  assert.deepEqual(campaign.selectedRegions,[]);
  assert.deepEqual(campaign.selectedMarkets,[]);
  const region=await planner.picker({scope:{campaignId,region:'South'}});
  assert.deepEqual(region.selectedRegions,['South']);
  assert.deepEqual(region.selectedMarkets,[]);
  const market=await planner.picker({scope:{campaignId,marketId:'austin'}});
  assert.deepEqual(market.selectedRegions,['South']);
  assert.deepEqual(market.selectedMarkets,['austin']);
  assert.equal(market.campaign?.revision,12);
  assert.equal(market.scope?.region,'South');
  await assert.rejects(planner.picker({scope:{campaignId,region:'Mid',marketId:'austin'}}),/outside the region/);
  await assert.rejects(planner.picker({scope:{campaignId,marketId:'unassigned'}}),/outside the campaign/);

  const url=new URL(chatgptCampaignUrl('plugin-id',{campaignId:'campaign',region:'South & Central',marketId:'austin'}));
  assert.equal(url.pathname,'/plugins/plugin-id/app/open_scoped_campaign_planner');
  const path=new URL(url.searchParams.get('path')!,url.origin);
  assert.equal(path.pathname,'/campaign-planner');
  assert.deepEqual(Object.fromEntries(path.searchParams),{campaignId:'campaign',region:'South & Central',marketId:'austin'});
});

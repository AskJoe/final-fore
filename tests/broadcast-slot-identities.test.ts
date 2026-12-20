import assert from 'node:assert/strict';
import test from 'node:test';
import {compareProposedOrder} from '../lib/order-assistant/order-rationale';
import {broadcastPlacementSlots,broadcastSlotIdentities,type BroadcastSlotCatalog} from '../lib/orders/broadcast-slot-identities';
import {heatMapDataset} from '../lib/orders/heat-map-dataset';
import type {OrderDocument,OrderLine} from '../lib/orders/store';
import type {VerifiedInput} from '../lib/orders/verified-inputs';

const morning='d7148db6-ae55-4328-bd9f-7f67f42eba34';
const evening='45737e65-9d76-4ecb-939d-e6294cf1740c';
const baseline={orderId:'order',revision:2};
const proposal={orderId:'order',revision:4,campaignId:'campaign'};
const line:OrderLine={id:'saved-line',media:'TV',marketId:'epic3-boise',station:'KTVB',program:'Early news',
  days:'M-F',format:':30',start:'2027-03-08',end:'2027-03-28',rate:17_500,quantity:10,amount:null,
  impressions:70_000,noCharge:false,notes:''};
const offer:OrderLine={...line,source:{kind:'broadcast',id:'rep-file',researchRowId:'published-row',label:'Rep quote',locator:'Rates!D18'}};
const history:VerifiedInput<'past-broadcast'>={id:'paid-record',source_ref:'Signed purchase order · row 59',verified_at:'2026-12-20',
  payload:{media:'TV',station:'Different source label',program:'Archived title',days:'M-F',format:':30',rate:12_500}};
const catalog:BroadcastSlotCatalog={revision:1,slots:[{id:morning,medium:'TV',spotSeconds:30},{id:evening,medium:'TV',spotSeconds:30}],links:[
  {kind:'order',reference:['order',2,'saved-line'],slotId:morning},
  {kind:'order',reference:['order',2,'another-slot'],slotId:evening},
  {kind:'draft',reference:['campaign','order',4,'replaced-line'],slotId:morning},
  {kind:'draft',reference:['campaign','order',4,'another-slot'],slotId:evening},
  {kind:'quote',reference:['rep-file','published-row','Rates!D18','2027-03-08','2027-03-28'],slotId:morning},
  {kind:'paid_rate',reference:['paid-record'],slotId:morning},
]};

test('a reviewed slot resolves by the exact occurrence and paid evidence IDs',()=>{
  const ids=broadcastSlotIdentities(catalog,[history]);
  const renamed={...line,station:'New display name',program:'Updated title'};
  assert.equal(ids.order(renamed,baseline)?.id,morning);
  assert.equal(ids.prior(ids.order(renamed,baseline))?.rate,12_500);
  assert.equal(ids.prior(ids.order(renamed,baseline))?.id,'paid-record');
  assert.equal(ids.order({...line,id:'unlinked'},baseline),undefined);
  assert.equal(ids.order(line,{...baseline,revision:3}),undefined);
  assert.equal(ids.order({...line,format:':15'},baseline),undefined);
  assert.equal(ids.prior(ids.order({...line,id:'another-slot'},baseline)),null);
});

test('a reviewed legacy order link supplies a blank spot length only on that exact revision',()=>{
  const ids=broadcastSlotIdentities(catalog,[history]);
  const legacy={...line,format:''};
  assert.equal(ids.prior(ids.order(legacy,baseline))?.id,'paid-record');
  assert.equal(ids.order(legacy,{...baseline,revision:3}),undefined);
  assert.equal(ids.order({...legacy,id:'unlinked'},baseline),undefined);
  assert.equal(ids.quote({...offer,format:''}),undefined);
});

test('quote cell and date tier are both required, and conflicting paid evidence produces no price',()=>{
  const conflicting={...history,id:'conflicting-record',payload:{...history.payload,rate:16_000}};
  const ids=broadcastSlotIdentities({...catalog,links:[...catalog.links,{kind:'paid_rate',reference:[conflicting.id],slotId:morning}]},[history,conflicting]);
  assert.equal(ids.quote({...offer,program:'Rep renamed this program'})?.id,morning);
  assert.equal(ids.quote({...offer,end:'2027-05-30'}),undefined);
  assert.equal(ids.quote({...offer,source:{...offer.source!,locator:'Rates!D19'}}),undefined);
  assert.equal(ids.prior(ids.quote(offer)),null);
});

test('Frankie compares a renamed or independently re-added slot by ID and keeps identical labels on separate slots',()=>{
  const ids=broadcastSlotIdentities(catalog);
  const document:OrderDocument={number:'',date:'',clientName:'',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',notes:'',
    start:line.start,end:line.end,lines:[line,{...line,id:'another-slot',quantity:6}]};
  const revised={...document,lines:[{...line,id:'replaced-line',program:'Renamed',quantity:12},
    {...line,id:'another-slot',quantity:4}]};
  const result=compareProposedOrder(document,revised,'TV',{
    current:broadcastPlacementSlots(ids,document.lines,baseline),proposed:broadcastPlacementSlots(ids,revised.lines,proposal),
  });
  assert.deepEqual(result.changes.map(row=>[row.current,row.proposed]).sort(),[[10,12],[6,4]]);
});

test('a confirmed current quote uses the unique ID-linked prior price as the target',()=>{
  const identities=broadcastSlotIdentities(catalog,[history]);
  const document:OrderDocument={number:'',date:'',clientName:'',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',notes:'',
    start:line.start,end:line.end,lines:[{...line,rateApproval:{recordId:'verified-approval',originalRate:19_000,rate:17_500}}]};
  const labels=['Station','Program','Schedule','Audience count','Spot rate'];
  const dataset=heatMapDataset(document,{market:'Boise',marketId:line.marketId,campaign:'campaign',orderId:'order',revision:2,
    year:2027,budget:0,identities,sheets:{TV:{
      columns:labels.map(label=>({label,width:100})),
      rows:[{id:'published-row',marketId:line.marketId,market:'Boise',program:'New name',rep:'',firm:'',source:null,
        cells:['KTVB','New name','M-F 6:00a-7:00a',7000,{value:175,unit:'USD',raw:'175',locator:'Rates!D18'}],line:offer}],
      total:1,page:1,pageCount:1,groupOptions:[],filterOptions:{market:[],client:[],rep:[],firm:[]},
      marketCoverage:undefined,quoteFacets:undefined,availability:'available',
    },Radio:null}});
  const quoted=dataset.cards.find(card=>card.id==='TV:published-row:0');
  assert.deepEqual([quoted?.slotId,quoted?.priorRateId,quoted?.priorRate,quoted?.negotiationTarget],
    [morning,'paid-record',12_500,12_500]);
  const placed=dataset.cards.find(card=>card.id==='saved:saved-line');
  assert.deepEqual([placed?.priorRate,placed?.negotiated,placed?.negotiationTarget],[12_500,17_500,null]);
});

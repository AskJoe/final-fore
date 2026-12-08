import assert from 'node:assert/strict';
import test from 'node:test';
import { checklistValue, parseChecklistChange, projectChecklistMarket, type ChecklistResearch } from '../lib/campaign-checklist';

const scope = { id:'campaign-1', clientId:'epic3', year:2027 };
const market = { id:'epic3-austin', name:'Austin', region:'South', start:'2027-02-22', end:'2027-05-16' };
const evidence: ChecklistResearch = {
  market_id:market.id, conversation_id:'conversation-1', state:'ready', duplicate_of:null,
  ff_research_conversations:{
    mode:'live', manifest:{clientId:'epic3',campaignKey:'2027-research',firmName:'Tegna'},
    recipient:{repId:'rep-1',name:'Tegna rep',firmName:'Tegna'},
  },
};
const order = {
  id:'order-1', origin_key:'broadcast|epic3|2027|market|epic3-austin', market_ids:[market.id],
  revision:2, lines:[{marketId:market.id,station:'KVUE-ABC',media:'TV'}],
};

test('automatic progress comes from verified research and saved placements for the exact campaign market',()=>{
  const projected=projectChecklistMarket(scope,market,[evidence],order,[{
    id:'copy-1',marketId:market.id,step:'copy',copySentAt:'2026-12-07T20:00:00Z',orderIds:[order.id],legacyRefs:[]
  }]);
  assert.equal(projected.automatic.research?.href,'/research/conversation-1');
  assert.equal(projected.automatic.draft?.href.includes('marketId=epic3-austin'),true);
  assert.equal(projected.automatic.copy?.href.includes('campaignId=campaign-1'),true);
  assert.equal(projected.automatic.rates,undefined);
  assert.deepEqual(projected.subjects.map(item=>[item.id,item.kind]),[['rep:rep-1','rep'],['station:TV:KVUE-ABC','station']]);
});

test('combined market groups, unrelated years, test uploads and incomplete or duplicate files stay unchecked',()=>{
  const alteredFiles=[
    {...evidence,market_id:'epic3-rochester-buffalo'},
    {...evidence,state:'checking'},
    {...evidence,duplicate_of:'original'},
    {...evidence,ff_research_conversations:{...evidence.ff_research_conversations,mode:'preview'}},
    {...evidence,ff_research_conversations:{...evidence.ff_research_conversations,manifest:{...evidence.ff_research_conversations.manifest,campaignKey:'2026-research'}}},
    {...evidence,ff_research_conversations:{...evidence.ff_research_conversations,manifest:{...evidence.ff_research_conversations.manifest,clientId:'other'}}},
  ];
  const projected=projectChecklistMarket(scope,market,alteredFiles,{...order,lines:[]},[{
    id:'copy-2',marketId:market.id,step:'copy',copySentAt:'2026-12-07T20:00:00Z',orderIds:[],legacyRefs:[{campaignId:'other-campaign',marketId:market.id}]
  }]);
  assert.deepEqual(projected.automatic,{});
  assert.deepEqual(projected.subjects,[]);
});

test('manual open and N/A take precedence over automatic evidence until reset',()=>{
  const proof={label:'Evidence',href:'/research'};
  assert.deepEqual(checklistValue(proof,'open'),{checked:false,mode:'manual'});
  assert.deepEqual(checklistValue(proof,'na'),{checked:false,mode:'na'});
  assert.deepEqual(checklistValue(undefined,'done'),{checked:true,mode:'manual'});
  assert.deepEqual(checklistValue(proof,'auto'),{checked:true,mode:'automatic'});
  assert.deepEqual(checklistValue(undefined,undefined),{checked:false,mode:'open'});
});

test('writes accept explicit status and revision for known fields and limit notes to market scope',()=>{
  assert.deepEqual(parseChecklistChange({marketId:market.id,subject:'',item:'rates',value:'open',revision:3}),
    {marketId:market.id,subject:'',item:'rates',value:'open',revision:3});
  assert.throws(()=>parseChecklistChange({marketId:market.id,subject:'rep:rep-1',item:'notes',value:'x',revision:1}));
  assert.throws(()=>parseChecklistChange({marketId:market.id,subject:'',item:'rates',value:'toggle',revision:1}));
  assert.throws(()=>parseChecklistChange({marketId:market.id,subject:'',item:'rates',value:'open',revision:-1}));
});


test('a rep send is checked only for the exact recipient and current issued revision',()=>{
  const withAddress={...evidence,ff_research_conversations:{...evidence.ff_research_conversations,
    recipient:{...evidence.ff_research_conversations.recipient,to:'rep@example.test'}}};
  const issued={...order,currentIssueId:'issue-1'};
  const sent={id:'send-1',order_id:order.id,issue_id:'issue-1',revision:order.revision,type:'sent',
    detail:{recipient:' REP@example.test ',sentAt:'2026-12-07T20:00:00Z'},corrects_event_id:null};
  const sendProof=(events:Parameters<typeof projectChecklistMarket>[5])=>
    projectChecklistMarket(scope,market,[withAddress],issued,[],events).subjects[0].repSend;
  assert.equal(sendProof([sent])?.label,'Order PDF send recorded 2026-12-07');
  assert.equal(sendProof([{...sent,revision:1}]),undefined);
  assert.equal(sendProof([{...sent,issue_id:'earlier-issue'}]),undefined);
  assert.equal(sendProof([{...sent,detail:{...sent.detail,recipient:'other@example.test'}}]),undefined);
  assert.equal(sendProof([sent,{...sent,id:'correct-1',type:'sendCorrected',corrects_event_id:sent.id}]),undefined);
});

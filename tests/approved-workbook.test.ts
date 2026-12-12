import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hostedMarket,pilotCampaign} from '../app/campaign/workbook/hosted';
import {marketOrderKey} from '../lib/orders/market-order';
import {cleanOrderDocument} from '../lib/orders/store';

const plan={id:pilotCampaign,year:2027,clientId:'epic3',name:'Sample',workflow:'broadcast',
 markets:[{marketId:'sample',region:'Mid',override:60000,channels:{r3:0}}]};
const scope={id:'order',year:plan.year,workflow:'broadcast' as const,clientId:plan.clientId,
 marketIds:['sample'],originKey:marketOrderKey(plan.clientId,plan.year,'sample'),revision:2};
const line={id:'12',marketId:'sample',station:'TEST',program:'Morning',media:'TV',quantity:3,amount:60000,
 impressions:30000,workbook:{vendor:'Example',weekly:'',terms:'',fixedCPM:null,internalNotes:'Keep',
 referenceCPM:'$20.00',comparison:'Higher · $15.00',target:'$150.00',approved:{amount:60000,spots:3,
 impressions:30000,schedule:'1 at $100 and 2 at $250',weekly:'',placement:'TEST · Morning',impsLabel:''}}};
function read(input:typeof line){
 const document=cleanOrderDocument({lines:[input]},scope);
 return hostedMarket(plan,{...scope,document}).lines[0];
}
test('mixed rate worksheet keeps package breakdown and comparisons without history',()=>{
 const row=read(line);
 assert.equal(row.schedule,line.workbook.approved.schedule);
 assert.equal(row.vs,line.workbook.comparison);
 assert.equal(row.amount,60000);
 assert.equal(row.target,'$150.00');
});
test('changed audience recalculates CPM and clears inapplicable target',()=>{
 const row=read({...line,impressions:60000});
 assert.equal(row.cpm,'$10.00');
 assert.equal(row.vs,'Lower · $15.00');
 assert.equal(row.target,'');
});

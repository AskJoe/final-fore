import assert from 'node:assert/strict';
import test from 'node:test';
import {negotiationPicks,type RankedSlot,type RegionsMarket,type RegionsOffers} from '../app/campaign/workbook/regions-data';
import {negotiationGridBatch} from '../app/campaign/workbook/regional-order-grid';
import {attachQuoteRepContacts} from '../app/campaign/workbook/view/rep-contacts';

const market:RegionsMarket={id:'epic3-cleveland',region:'Mid',title:'Cleveland',current:[],proposed:[],digital:false};
const offer=(id:string,slotId:string,options:Partial<RankedSlot>={}):RankedSlot=>({
 id,slotId,researchRowId:id,priorRateId:'paid-'+slotId,source:'file-'+id,medium:'Radio',
 station:'WMMS-FM',program:'Morning drive',slot:'M-F 6a-10a',rank:1,audience:4500,
 rate:11000,quote:11000,negotiated:null,priorRate:9500,negotiationTarget:null,...options,
});
const currentIncrease=offer('current-increase','ordered');
const unbooked=offer('same-station','unbooked',{radioSubmittedAudience:5000,priorImpressionsPerSpot:9500});
const noIncrease=offer('same-price','same-price',{rate:9500,quote:9500,radioSubmittedAudience:9500,priorImpressionsPerSpot:9500});
const cpmOnly=offer('cpm-only','cpm-only',{rate:9500,quote:9500,radioSubmittedAudience:5000,priorImpressionsPerSpot:9500});
const noPaidPrice=offer('unverified','unverified',{priorRateId:undefined,radioSubmittedAudience:5000,priorImpressionsPerSpot:9500});
const noSlot=offer('unlinked','unlinked',{slotId:undefined});
const news=offer('news','news',{needsNegotiation:true,priorRate:null,priorRateId:undefined,rate:3500});
const savedOnly=offer('unranked','saved-only');
const draftOnly=offer('draft-only','draft-only',{radioSubmittedAudience:5000,priorImpressionsPerSpot:9500});
const offers:RegionsOffers={
 ranked:[news,currentIncrease,cpmOnly,unbooked,noIncrease,noPaidPrice,noSlot,draftOnly],
 quoted:[news,currentIncrease,cpmOnly,unbooked,noIncrease,noPaidPrice,noSlot,savedOnly,draftOnly],
 orderPricing:{
  first:{...currentIncrease,rate:9500},
  second:noIncrease,third:noPaidPrice,fourth:noSlot,fifth:savedOnly,sixth:cpmOnly,
 },
 proposalPricing:{first:draftOnly},
 unavailable:[],
};

test('Mid Negotiations includes news and exact ranked Current Order rate or CPM increases',()=>{
 assert.deepEqual(negotiationPicks(offers).map(slot=>slot.id),['news','current-increase','cpm-only']);
 assert.deepEqual(negotiationPicks(offers,false).map(slot=>slot.id),['news','current-increase']);
});

test('a ranked Current Order increase keeps its quote rep and matching price difference in Sheets',()=>{
 const updated=attachQuoteRepContacts(offers,{Radio:[{
  id:currentIncrease.researchRowId!,marketId:market.id,market:market.title,program:'Morning drive',rep:'Exact Rep',firm:'Exact Firm',
  cells:[],source:{kind:'broadcast-research',id:currentIncrease.source,title:'original.xlsx'},line:null,
 }]},[{
  id:currentIncrease.source,source:'portal',uploader:null,
  conversation:{recipient:{name:'Exact Rep',firmName:'Exact Firm',to:'rep@example.com'}},
 }],{clients:[],stations:[],firms:[],reps:[]});
 const requests=negotiationGridBatch({sheets:[]},'Mid',2027,[{market,offers:updated}]);
 const batch=requests.find(request=>'updateCells' in request)?.updateCells as {
  rows:{values:{userEnteredValue?:{stringValue?:string;numberValue?:number}}[]}[];
 };
 assert.equal(batch.rows.length,5);
 assert.deepEqual(batch.rows[3].values.slice(7).map(cell=>cell.userEnteredValue),[
  {numberValue:95},{numberValue:110},{numberValue:15},undefined,undefined,undefined,undefined,undefined,
  {stringValue:'Exact Firm'},{stringValue:'Exact Rep'},{stringValue:'rep@example.com'},
  undefined,undefined,
 ]);
 assert.equal(batch.rows[1].values[14].userEnteredValue?.stringValue,'CPM increase');
 assert.equal(batch.rows[4].values[6].userEnteredValue?.numberValue,4500);
 assert.deepEqual(batch.rows[4].values.slice(7,15).map(cell=>cell.userEnteredValue),[
  {numberValue:95},{numberValue:95},undefined,{numberValue:5000},{numberValue:19},{numberValue:9500},{numberValue:10},{numberValue:9},
 ]);
});

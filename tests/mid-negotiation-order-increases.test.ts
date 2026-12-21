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
const unbooked=offer('same-station','unbooked');
const noIncrease=offer('same-price','same-price',{rate:9500});
const noPaidPrice=offer('unverified','unverified',{priorRateId:undefined});
const noSlot=offer('unlinked','unlinked',{slotId:undefined});
const news=offer('news','news',{needsNegotiation:true,priorRate:null,priorRateId:undefined,rate:3500});
const savedOnly=offer('unranked','saved-only');
const draftOnly=offer('draft-only','draft-only');
const offers:RegionsOffers={
 ranked:[news,currentIncrease,unbooked,noIncrease,noPaidPrice,noSlot,draftOnly],
 quoted:[news,currentIncrease,unbooked,noIncrease,noPaidPrice,noSlot,savedOnly,draftOnly],
 orderPricing:{
  first:{...currentIncrease,rate:9500},
  second:noIncrease,third:noPaidPrice,fourth:noSlot,fifth:savedOnly,
 },
 proposalPricing:{first:draftOnly},
 unavailable:[],
};

test('Mid Negotiations includes news and exact saved Current Order increases from the ranked list',()=>{
 assert.deepEqual(negotiationPicks(offers).map(slot=>slot.id),['news','current-increase']);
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
 assert.equal(batch.rows.length,4);
 assert.deepEqual(batch.rows[3].values.slice(7).map(cell=>cell.userEnteredValue),[
  {numberValue:95},{numberValue:110},{numberValue:15},undefined,undefined,
  {stringValue:'Exact Firm'},{stringValue:'Exact Rep'},{stringValue:'rep@example.com'},
 ]);
});

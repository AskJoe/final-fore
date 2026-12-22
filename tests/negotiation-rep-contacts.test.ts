import assert from 'node:assert/strict';
import test from 'node:test';
import {negotiationGridBatch} from '../app/campaign/workbook/regional-order-grid';
import type {RankedSlot,RegionsMarket,RegionsOffers} from '../app/campaign/workbook/regions-data';
import {attachQuoteRepContacts} from '../app/campaign/workbook/view/rep-contacts';
import type {ResearchRow} from '../lib/orders/sources';

const market:RegionsMarket={
 id:'epic3-boise',region:'Mid',title:'Boise',current:[],proposed:[],digital:false,
};
const research=(id:string,file:string,rep:string):ResearchRow=>({
 id,marketId:market.id,market:market.title,program:'Evening News',rep,firm:'Station Sales',
 cells:[],source:{kind:'broadcast-research',id:file,title:'Avail.xlsx'},line:null,
});
const ranked=(id:string,source:string):RankedSlot=>({
 id:id+':0',medium:'TV',station:'KAAA',program:'Evening News',slot:'M-F 6p',source,researchRowId:id,
 rank:1,audience:4500,rate:11000,quote:11000,negotiated:null,negotiationTarget:null,priorRate:10000,needsNegotiation:true,
});
const first=ranked('quote-one','file-one'),second=ranked('quote-two','file-two');
const base:RegionsOffers={quoted:[first,second],ranked:[first,second],orderPricing:{},unavailable:[]};

test('same-station offers keep the rep attached to their own quote and a missing email stays blank in Sheets',()=>{
 const contacts=attachQuoteRepContacts(base,{TV:[research('quote-one','file-one','Avery Lane'),
  research('quote-two','file-two','Blake Cross')]},[
  {id:'file-one',source:'portal',uploader:null,conversation:{recipient:{repId:'rep-a',firmId:'firm-1',name:'Avery Lane',firmName:'A Sales',to:'old@example.com'}}},
  {id:'file-two',source:'portal',uploader:null,conversation:{recipient:{repId:'rep-b',firmId:'firm-2',name:'Blake Cross',firmName:'B Sales'}}},
 ],{clients:[],firms:[],stations:[],reps:[{id:'rep-a',firmId:'firm-1',email:'avery@example.com'}]});
 assert.deepEqual(contacts.ranked.map(slot=>slot.repContact),[
  {firm:'A Sales',name:'Avery Lane',email:'avery@example.com'},
  {firm:'B Sales',name:'Blake Cross',email:''},
 ]);
 const requests=negotiationGridBatch({sheets:[{properties:{sheetId:202702703,title:'Negotiations',gridProperties:{rowCount:5,columnCount:11}}}]},
  'Mid',2027,[{market,offers:contacts}]);
 const batch=requests.find(r=>'updateCells' in r)?.updateCells as {
  range:{endColumnIndex:number}; rows:{values:{userEnteredValue?:{stringValue?:string;numberValue?:number}}[]}[];
 };
 assert.equal(batch.range.endColumnIndex,20);
 assert.deepEqual(batch.rows[1].values.slice(9).map(c=>c.userEnteredValue?.stringValue),
  ['Increase / spot','2027 submitted imps / spot','2027 submitted CPM','2026 paid imps / spot','2026 paid CPM','CPM increase','Rep firm','Rep name','Rep email','Radio quote dates','Radio quote status']);
 assert.deepEqual(batch.rows[2].values.slice(9).map(c=>c.userEnteredValue),
  [{numberValue:10},{numberValue:4500},{numberValue:24.44},undefined,undefined,undefined,{stringValue:'A Sales'},{stringValue:'Avery Lane'},{stringValue:'avery@example.com'},undefined,undefined]);
 assert.deepEqual(batch.rows[3].values.slice(15,18).map(c=>c.userEnteredValue),
  [{stringValue:'B Sales'},{stringValue:'Blake Cross'},undefined]);
});

test('a different quote file cannot lend a contact and an unrelated email sender stays blank',()=>{
 const contacts=attachQuoteRepContacts(base,{TV:[research('quote-one','file-two','Blake Cross'),
  research('quote-two','file-two','Blake Cross')]},[
  {id:'file-two',source:'email',uploader:'Someone Else <else@example.com>',conversation:{recipient:{
   repId:'rep-b',firmId:'firm-2',name:'Blake Cross',firmName:'B Sales',to:'blake@example.com',
  }}},
 ],{clients:[],firms:[],stations:[],reps:[]});
 assert.equal(contacts.ranked[0].repContact,undefined);
 assert.deepEqual(contacts.ranked[1].repContact,{firm:'B Sales',name:'Blake Cross',email:''});
});

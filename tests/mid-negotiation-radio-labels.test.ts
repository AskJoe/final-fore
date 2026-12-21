import assert from 'node:assert/strict';
import test from 'node:test';
import {negotiationGridBatch} from '../app/campaign/workbook/regional-order-grid';
import type {RankedSlot,RegionsMarket} from '../app/campaign/workbook/regions-data';

test('Mid Negotiations exports the full radio title and submitted genre with the daypart',()=>{
 const market:RegionsMarket={id:'epic3-cleveland',region:'Mid',title:'Cleveland',current:[],proposed:[],digital:false};
 const offer:RankedSlot={
  id:'quote-current',rank:1,medium:'Radio',station:'WTAM-AM',program:'Afternoon News',slot:'M-F 3p-7p',
  audience:3575,rate:3500,quote:3500,negotiated:null,priorRate:null,negotiationTarget:null,source:'file',
  needsNegotiation:true,radioGenre:'Talk - News/Talk',
 };
 const ranked=[offer,{...offer,id:'quote-other',program:'M-F 6a-10a',slot:'M-F 6a-10a',radioGenre:undefined}];
 const requests=negotiationGridBatch({sheets:[]},'Mid',2027,[{
  market,offers:{ranked,quoted:ranked,orderPricing:{},unavailable:[]},
 }]);
 const batch=requests.find(request=>'updateCells' in request)?.updateCells as {
  rows:{values:{userEnteredValue?:{stringValue?:string}}[]}[];
 };
 assert.equal(batch.rows[2].values[4].userEnteredValue?.stringValue,'Afternoon News · M-F 3p-7p · Talk - News/Talk');
 assert.equal(batch.rows[2].values[5].userEnteredValue?.stringValue,'M-F 3p-7p');
 assert.equal(batch.rows[3].values[4].userEnteredValue?.stringValue,'M-F 6a-10a');
});

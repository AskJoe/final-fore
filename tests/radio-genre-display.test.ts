import test from 'node:test';
import assert from 'node:assert/strict';
import {buyingReview} from '../lib/orders/buying-review';
import {placement} from '../app/campaign/region/data';
import {withRadioGenre} from '../lib/orders/radio-display';
import {clientBroadcast} from '../lib/orders/client-broadcast';
import {orderPdfMarkup,type PrintOrder} from '../lib/orders/print-markup';
import type {OrderLine} from '../lib/orders/store';

const hash='ce871680ed6adecc8f0dadbdbc61b73c2c222a21b48fa116fd4455a2d77b50fa';
function radio(station:string):OrderLine {
  return {id:station,media:'Radio',station,marketId:'epic3-denver',program:'M-F 6a-10a',
    days:'M-F',start:'2027-03-08',end:'2027-05-30',format:':30',amount:null,rate:10000,
    impressions:210000,quantity:60,weeks:12,spotsPerWeek:5,notes:'',noCharge:false,
    source:{kind:'broadcast',id:'denver',label:'DENVER-CO.xlsx',facts:[
      {label:'Daypart',value:'M-F 6a-10a'},{label:'Source content hashes',value:hash}]}};
}
test('Denver preview and print agree on client labels while retaining the reviewed source and terms',()=>{
  for(const [station,genre,display] of [
    ['KOA-AM','Talk - News/Talk','Talk - News/Talk'],
    ['KRFX-FM','Rock - Classic Rock 70s core','Rock - Classic Rock'],
  ]){
    const line=radio(station),before=structuredClone(line),view=placement(line);
    assert.deepEqual(view.printFacts,[{label:'Daypart',value:line.program},{label:'Genre',value:genre}]);
    assert.equal(view.total,600000);
    const doc:PrintOrder={start:line.start,end:line.end,clientName:'Topco',number:'',date:'',buyer:'',
      buyerEmail:'',terms:'',vendor:'',rep:'',billing:'',notes:'',lines:[withRadioGenre(line)]};
    const html=orderPdfMarkup(doc,'',{'epic3-denver':'Denver'},true,true);
    const preview={...line,source:{...line.source!,facts:view.printFacts}};
    assert.equal(clientBroadcast(preview,doc).genre,display);
    assert.ok(html.includes('<small>'+display+'</small>'));
    assert.ok(!html.includes(hash));
    assert.deepEqual(line,before);
  }
});
test('Omaha client preview and PDF shorten only the three reviewed 2027 formats',()=>{
  for(const [station,genre,display] of [
    ['KXKT-FM','Country - Mainstream','Country'],
    ['KGOR-FM','Adult Hits - Classic Hits 70-80s','Adult Hits - Classic Hits'],
    ['KGOR-FM','Adult Hits - Classic Hits 70s–80s','Adult Hits - Classic Hits'],
    ['KFAB-AM','Talk - News/Talk','News/Talk'],
  ]){
    const line=radio(station);
    line.marketId='epic3-omaha';
    line.source!.facts=[{label:'Genre',value:genre}];
    const before=structuredClone(line);
    const doc:PrintOrder={start:line.start,end:line.end,clientName:'Topco',number:'',date:'',buyer:'',
      buyerEmail:'',terms:'',vendor:'',rep:'',billing:'',notes:'',lines:[line]};
    const preview={...line,source:{...line.source!,facts:placement(line).printFacts}};
    assert.equal(clientBroadcast(preview,doc).genre,display);
    const html=orderPdfMarkup(doc,'',{'epic3-omaha':'Omaha'},true,true);
    assert.ok(html.includes('<small>'+display+'</small>'));
    assert.ok(!html.includes(genre));
    assert.equal(clientBroadcast({...line,marketId:'epic3-lincoln'},doc).genre,genre);
    assert.deepEqual(line,before);
  }
});
test('keep explicit, embedded and unknown formats, and never borrow a genre from another file or medium',()=>{
  const explicit=radio('KOA-AM');
  explicit.source!.facts!.push({label:'Station format',value:'Confirmed'});
  const other=radio('KRFX-FM');
  other.source!.facts![1].value='unrelated';
  const tv=radio('KOA-AM');
  tv.media='TV';
  for(const l of [explicit,other,tv,radio('KOA-AM Local talk'),radio('KALC-FM Modern Adult Contemporary'),
      radio('KKSE-FM Sports'),radio('KOA-FM')])assert.equal(withRadioGenre(l),l);
});

test('buyer review uses the same reviewed source formats as the client PDF without changing the order',()=>{
  const line=radio('KRFX-FM'),original=structuredClone(line);
  const scope={clientId:'epic3',year:2027,marketId:line.marketId};
  const review=(l:OrderLine)=>buyingReview({start:l.start,end:l.end,lines:[l]},scope).notes.join();
  assert.doesNotMatch(review(line),/has no station format/);
  assert.match(review({...line,source:undefined}),/has no station format/);
  assert.deepEqual(line,original);
});

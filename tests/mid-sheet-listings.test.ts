import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {workbookView} from '../lib/broadcast/view';
import type {ResearchSheet} from '../lib/broadcast/workbook';
import {initial} from '../lib/domain/directory';
import {broadcastOrderResearch} from '../lib/orders/sources';
import {publishedSpotRate} from '../lib/orders/quote-check';
import {heatMapDataset} from '../lib/orders/heat-map-dataset';
import {sheetFields,tvSheetAudience} from '../app/campaign/region/negotiation-fields';
import type {RankedSlot} from '../app/campaign/workbook/regions-data';

const campaign={id:'d4d1cf68-9534-4573-aa04-038badd64625',year:2027};
const flight={start:'2027-03-08',end:'2027-05-30'};
const scripts=['placements','view-state','schedule','order-history']
 .map(file=>readFileSync('app/campaign/region/'+file+'.js','utf8')).join('\n');
function render(id:string,cards:unknown[],saved:unknown[]=[],unquoted:unknown[]=[],boot=campaign){
 const events={addEventListener(){}};
 return runInNewContext(scripts+`
  initMarket(m);
  attachOffers(m,{cards,saved,digital:[],unquoted});
  const visible=offersFor(m),r=visible[0];
  const initial=[scheduleRows(m).length,considered.size];
  considered.add(r.id);
  ({visible,initial,action:orderAction(r),weeks:flightWeeks(r),note:placementNote(r),rate:fieldRate(r),
    negotiated:records[r.id]?.rate})
 `,{boot,m:{id,region:'Mid',...flight},cards,saved,unquoted,phase:1,byId:new Map(),rows:[],records:{},
  money:String,date:String,document:{...events,createElement:()=>({setAttribute(){}}),body:{append(){}}},window:events});
}
const boise='epic3-boise';
const base={station:'KTVB',medium:'TV',key:'station',index:1,program:'NBC News',slot:'Mo-Fr 5:30p-6:00p',
 rate:50000,sheetAudience:15498,quotedImpressionsPerSpot:15498,sourceName:'2027 - KTVB-Avail.xlsx',
 quoteStart:'2027-02-01',quoteEnd:'2027-05-30',researchRowId:'first'};
const extra={...base,key:'other',index:2,sheetAudience:undefined,quotedImpressionsPerSpot:15973,researchRowId:'second'};
const approved={quote_key:'station',rate:45000,approved_rate:45000,note:'Accepted by rep'};

test('Mid worksheet identity requires station, hours, amount, TV and an unambiguous ID',()=>{
 const id=JSON.stringify([boise,'slot']);
 const header=['Media','Station','Quoted hours','2027 price','2027 submitted imps / spot','Radio quote status','Final Fore placement ID'];
 const data=['TV','KTVB-NBC',base.slot,500,15498,'',id];
 const read=(rows:(string|number)[][])=>sheetFields([header,...rows],new Set([boise])).get(id);
 const slot={...base} as unknown as RankedSlot;
 assert.equal(tvSheetAudience(read([data]),boise,slot,50000),15498);
 assert.equal(tvSheetAudience(read([data,data]),boise,slot,50000),undefined);
 assert.equal(tvSheetAudience(read([data]),boise,slot,1000),undefined);
 for(const field of [{medium:'Radio' as const},{slot:'Sat'},{station:'KIVI'}])
  assert.equal(tvSheetAudience(read([data]),boise,{...slot,...field},50000),undefined);
});
test('Boise keeps the real source, note and approval and exposes alternative audiences',()=>{
 const data=render(boise,[extra,base],[approved]);
 assert.equal(data.visible.length,1);
 assert.equal(data.visible[0].key,base.key);
 assert.equal(data.visible[0].alternatives[0].audience,15973);
 assert.equal(data.note,approved.note);
 assert.equal(data.rate,approved.rate);
 assert.equal(data.initial.join(','),'0,0');
 assert.match(data.action,/Add to order/);
 const same=render(boise,[{...extra,sheetAudience:15498,quotedImpressionsPerSpot:15498},base],
  [approved,{...approved,quote_key:'other',note:'Second confirmation'}]);
 assert.equal(same.visible.length,1);
 assert.deepEqual([same.note,same.visible[0].alternatives[0].note].sort(),['Accepted by rep','Second confirmation']);
});
test('conflicting prices, decisions, partial flights and missing worksheet stay separate',()=>{
 for(const alt of [{rate:1000},{quoteEnd:'2027-03-28'},{format:':60'},{program:'Sports'}])
  assert.equal(render(boise,[base,{...extra,...alt}],[approved]).visible.length,2);
 assert.equal(render(boise,[base,extra],[approved,{quote_key:'other',rate:35000,note:'Counter'}]).visible.length,2);
 assert.equal(render(boise,[{...base,sheetAudience:undefined},extra],[approved]).visible.length,2);
 assert.equal(render(boise,[base,extra],[approved],[],{...campaign,id:'unrelated'}).visible.length,2);
});
test('each audited catalog station requires a single matching, unedited placeholder',()=>{
 for(const [id,station] of Object.entries({'hill-cincinnati':'WCPO','colorado-springs':'KKTV','des-moines':'WHO',
  'fort-wayne':'WANE','kansas-city':'WDAF','hill-knoxville':'WBIR','hill-nashville':'WTVF'})){
  const offer={...base,station};
  const blank={id:'catalog:old',key:'old',media:'TV',station:station+'-ABC',program:station+' '+base.program+' · '+base.slot,
   days:base.slot,audience:15498,...flight};
  const withBlank=(row:unknown,saved:unknown[]=[])=>render('epic3-'+id,[offer],saved,[row]).visible;
  assert.equal(withBlank(blank).length,1);
  assert.equal(withBlank(blank,[{quote_key:'old',note:'Retain this'}]).length,2);
  assert.equal(withBlank({...blank,audience:4000}).length,2);
  assert.equal(withBlank({...blank,days:'Sat'}).length,2);
 }
});
test('Denver requires the worksheet-linked time-only renewal and the approved source',()=>{
 const offer={...base,station:'KCNC',source:'file',program:'Early news'};
 const other={...offer,program:offer.slot,quotedImpressionsPerSpot:null,index:2,key:'other'};
 const data=render('epic3-denver',[offer,other],[approved]);
 assert.equal(data.visible.length,1);
 assert.equal(data.rate,approved.rate);
 assert.equal(render('epic3-denver',[offer,{...other,source:'other'}],[approved]).visible.length,2);
});
test('Lexington keeps the submitted WLEX and WTVQ dates but schedules flat rates through May 30',async()=>{
 const marketId='epic3-hill-lexington-ky',market='Lexington, KY';
 const source={id:'file',name:'Availability.xlsx',market,marketId,rep:'Rep',firm:'Firm'};
 const rate={value:150,unit:'USD',locator:'Sheet1!B55',raw:'150'};
 const rows=['WLEX','WTVQ','WKYT','WLEX','WTVQ'].map((station,i)=>({
  id:'tv-'+i,market,sourceMarketId:marketId,client:'EPIC3',sourceKeys:['source'],locator:rate.locator,
  cells:[station,'News',rate],avail:true,pricePeriods:[{start:'2026-12-28',through:i===3?'2027-02-30':i===4?'2027-03-07':'2027-03-28',rate}]}));
 const sheet:ResearchSheet={columns:['Station','Program','Spot rate'].map(label=>({label,width:80})),rows,
  sources:{source:{files:[source]}},totals:{values:15,files:1,submissions:1}};
 const read=(campaignId:string,full=true)=>broadcastOrderResearch(initial(),{marketId,year:2027,clientId:'epic3',
  workflow:'broadcast',sheet:'tv',campaignFlight:{...flight,campaignId}},
  async(name,query)=>({view:workbookView(name,sheet,[],query),reviews:[]}),undefined,true,full);
 const cards=(tv:Awaited<ReturnType<typeof read>>)=>heatMapDataset(
  {number:'',date:'',clientName:'Weed Man',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',...flight,notes:'',lines:[]},
  {market,marketId,orderId:'draft',campaign:campaign.id,revision:1,year:2027,budget:0,sheets:{TV:tv,Radio:null}}).cards;
 const result=await read(campaign.id);
 const lines=result.rows.flatMap(r=>r.periods?.map(p=>p.line)??[]);
 assert.equal(lines.length,2);
 for(const line of lines){
  assert.equal(publishedSpotRate(line),15000);
  assert.equal(line.start,flight.start);
  assert.equal(line.end,'2027-03-28');
  assert.equal(line.source?.locator,rate.locator);
  const offer=cards(result).find(c=>c.researchRowId===line.source?.researchRowId);
  assert.equal(offer?.tieredQuote,false);
  const data=render(marketId,[{...base,station:line.station,rate:line.rate,quoteStart:line.start,quoteEnd:line.end,tieredQuote:offer.tieredQuote}]);
  assert.equal(data.weeks.join(','),'0,1,2,3,4,5,6,7,8,9,10,11');
  assert.match(data.action,/Add to order/);
  assert.equal(data.initial.join(','),'0,0');
 }
 assert.ok((await read('another')).rows.every(r=>!r.periods?.length));
 const wlex=async()=>cards(await read(campaign.id,false)).filter(c=>c.researchRowId==='tv-0');
 rows[0].pricePeriods.push({start:'2027-03-29',through:flight.end,rate:{...rate}});
 assert.deepEqual((await wlex()).map(c=>c.tieredQuote),[false,false]);
 rows[0].pricePeriods[1].rate.value=175;
 const tiers=await wlex();
 assert.deepEqual(tiers.map(c=>c.tieredQuote),[true,true]);
 assert.equal(render(marketId,[{...base,tieredQuote:tiers[0].tieredQuote,quoteStart:tiers[0].quoteStart,
  quoteEnd:tiers[0].quoteEnd}]).weeks.join(','),'0,1,2');
});

test('KTVB keeps a worksheet note or open counter alongside unedited alternative audiences',()=>{
 for(const decision of [{quote_key:base.key,note:'Waiting for rep'},{quote_key:base.key,note:'Asked for $350',rate:35000}]){
  const data=render(boise,[extra,base],[decision]);
  assert.equal(data.visible.length,1);
  assert.equal(data.visible[0].key,base.key);
  assert.equal(data.note,decision.note);
  assert.equal(data.negotiated,decision.rate);
  assert.equal(data.rate,null,'A note or open counter must not become an approved price');
  assert.equal(data.visible[0].alternatives[0].audience,15973);
  assert.equal(data.initial.join(','),'0,0');
  const competing={...approved,quote_key:extra.key,rate:40000,approved_rate:40000};
  assert.equal(render(boise,[extra,base],[decision,competing]).visible.length,2);
  assert.equal(render(boise,[{...extra,rate:1000},base],[decision]).visible.length,2);
 }
});

test('WTVF retains dates of an unquoted later start with the same end in Details',()=>{
 const placeholder={id:'catalog:old',key:'old',media:'TV',program:base.program,days:base.slot,
  audience:base.sheetAudience,start:'2027-03-22',end:flight.end};
 const list=(row=placeholder,station='WTVF',id='epic3-hill-nashville',saved:unknown[]=[])=>
  render(id,[{...base,station}],saved,[{...row,station}]).visible;
 const grouped=list();
 assert.equal(grouped.length,1);
 assert.equal(grouped[0].alternatives[0].start,placeholder.start);
 assert.equal(grouped[0].alternatives[0].end,placeholder.end);
 assert.equal(list({...placeholder,end:'2027-05-23'}).length,2);
 assert.equal(list({...placeholder,start:'2027-06-01'}).length,2);
 assert.equal(list(placeholder,'WDAF','epic3-kansas-city').length,2);
 assert.equal(list(placeholder,undefined,undefined,[{quote_key:placeholder.key,note:'Separate request'}]).length,2);
});

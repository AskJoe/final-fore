import {test} from 'node:test';
import assert from 'node:assert/strict';
import directory from '../data/nielsen-spring-2026.json';
import {radioMarket,followUp} from '../lib/orders/radio-market';
import {radioRatingBook} from '../lib/orders/station-books';
import {indexRadioBooks,matchedRadioWindow} from '../lib/orders/broadcast-radio-evidence';
import {spring,type Rating} from '../app/campaign/workbook/spring';

test('Directory has all campaign keys, explicit unknowns and separate metros',()=>{
 assert.equal(Object.keys(directory.markets).length,35);
 const nw=radioMarket('epic3-arkansas-nwa',2027);
 assert.equal(nw.entries[0].code,'503');
 assert.equal(nw.entries[0].type,'2A');
 assert.equal(nw.seasonal,true);
 assert.match(nw.guidance,/Do not request monthly/);
 assert.equal(radioMarket('epic3-oklahoma-city',2027).entries[0].reports,12);
 assert.equal(radioMarket('epic3-austin',2027).entries[0].reports,13);
 assert.equal(radioMarket('epic3-green-bay-appleton',2027).entries.length,2);
 assert.equal(radioMarket('epic3-merrillville-valparaiso',2027).status,'unverified');
 assert.equal(radioMarket('epic3-arkansas-nwa',2028).status,'unverified');
});
const line={placement:'TEST-FM · M-F 6a-8a',group:'Radio',spots:10,gross:30000};
function book(period:string,people:number):Rating[]{
 return [6,7].map(h=>({period,station:'TEST-FM',kind:'TAPSCAN hourly ranker',slot:'M-F '+h+'a-'+(h+1)+'a',book:'Test Metro | '+period,people,demo:'Adults 35-64'}));
}
test('Only like-for-like seasonal audiences contribute to trends',()=>{
 const current=book('Nielsen Radio Spring 2026',3000);
 const result=spring([...current,...book('Nielsen Radio Spring 2025',2400),...book('Nielsen Radio Fall 2025',1800),...book('SP26/FA25',9000)],2027,line);
 assert.equal(result.imps,30000);
 assert.match(result.trend,/Spring 2025 2,400, Fall 2025 1,800, Spring 2026 3,000/);
 assert.match(result.trend,/25.0%/);
 const trender={...book('SP25',2000)[0],kind:'TAPSCAN trend',slot:'M-F 6a-8a'};
 assert.match(spring([...current,trender],2027,line).trend,/50.0%/);
 for(const bad of [{slot:'M-F 6a-10a'},{demo:'Adults 18-34'},{book:'Other | SP25'},{period:'SP25/FA24'}])
  assert.match(spring([...current,{...trender,...bad}],2027,line).trend,/insufficient/);
 assert.equal(spring([{...trender,period:'SP26',book:'Test Metro | SP26'}],2027,line).imps,undefined);
});
test('Do not confuse negotiations, confirmed rates, pending quotes and clearance',()=>{
 assert.equal(followUp('Submitted','Emailed rep to lower rate.'),'Negotiation underway');
 assert.equal(followUp('Submitted','Asking iheart if they can lower rate.'),'Negotiation underway');
 assert.equal(followUp('2026 rate · exact 2027 quote needed',''),'Negotiation target');
 assert.equal(followUp('Submitted','have KFOR identify the six available Sundays'),'Booking clearance');
 assert.equal(followUp('Confirmed rate',''),'Agreed rate');
 assert.equal(followUp('',''),'Internal review');
});

test('Kansas City rounded Nielsen PPM hours are matched only to the documented metro, book and full weekday window',()=>{
 const original='KANSAS CITY Mar26 MSA ARB PPM';
 const normalized=radioRatingBook(original,'2026-03','Rounded radio hourly',['Kansas City']);
 assert.equal(normalized,'Kansas City | Nielsen Radio Mar 2026');
 assert.equal(radioRatingBook(original,'2026-07','Rounded radio hourly',['Kansas City']),null);
 assert.equal(radioRatingBook(original,'2026-03','Rounded radio hourly',['Omaha']),null);
 assert.equal(radioRatingBook(original,'2026-03','Katz market proposal',['Kansas City']),null);
 const rows=[7000,3000,5000].map((people,i)=>({station:'KMBZ-FM',period:'2026-03',book:normalized!,
   kind:'Rounded radio hourly',people,slot:'M-F '+(i+7)+'a-'+(i+8)+'a',demo:'Adults 35-64'}));
 const trend={...rows[0],kind:'Rounded radio trend',people:19000};
 const slot={station:'KMBZ-FM',start:420,end:600,days:[0,1,2,3,4],rate:5500};
 assert.equal(matchedRadioWindow(indexRadioBooks([...rows,trend]),2027,slot)?.imps,5000);
 assert.equal(matchedRadioWindow(indexRadioBooks([rows[0],rows[1],trend]),2027,slot)?.imps,undefined);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {endForWeeks,flightError,flightSlots,planFlight,pricePeriod} from '../app/campaign/region/flight-edit';
import {projectBroadcastSchedule} from '../lib/orders/spot-assignments';
import type {OrderLine} from '../lib/orders/store';

const start='2027-04-19';
const previous={'2027-04-19':1,'2027-04-26':1};
const terms={quoteStart:start,quoteEnd:'2027-05-02',tieredQuote:false};
test('Colorado Springs two-week TV buy can be extended to six at the saved spot rate',()=>{
 const days='M-F 6P',program='NewsChannel 13';
 const end=endForWeeks(start,6,days,program,terms);
 assert.equal(end,'2027-05-30');
 const plan=planFlight({start,end},6,days,program,previous,2,terms);
 assert.ok(plan.weekly);
 assert.deepEqual(plan.weekly,{...previous,'2027-05-03':1,'2027-05-10':1,'2027-05-17':1,'2027-05-24':1});
 const line={media:'TV',start,end,days,program,rate:19000,quantity:2,audience:12210} as OrderLine;
 const saved=projectBroadcastSchedule(line,{start,end:terms.quoteEnd},{dated:{},weekly:plan.weekly}).line;
 assert.equal(saved?.weeks,6);
 assert.equal(saved?.rate,19000);
 assert.equal(saved?.quantity,6);
 assert.equal(saved?.workbook?.weekly,'1 1 1 1 1 1');
});

const selected=[{label:'Selected period start',value:start},{label:'Selected period end',value:terms.quoteEnd}];
const savedRates=(...rates:number[])=>[...selected,{label:'All quoted periods',
 value:JSON.stringify(rates.map((value,i)=>({rate:{value},cpm:{value:10+i}})))}];
test('a dated availability or repeated flat price permits the full flight',()=>{
 for(const facts of [selected,savedRates(100),savedRates(100,100),[...selected,{label:'Tiered pricing',value:'no'}]]){
  assert.equal(pricePeriod(facts),undefined);
  assert.equal(endForWeeks(start,6,'M-F','News',pricePeriod(facts)),'2027-05-30');
 }
});
test('a change in price constrains both dates, while ordinary avail dates do not',()=>{
 const period=pricePeriod(savedRates(100,125));
 assert.deepEqual(period,pricePeriod([...selected,{label:'Tiered pricing',value:'yes'}]));
 assert.equal(pricePeriod([{label:'Flight end',value:terms.quoteEnd}]),undefined);
 assert.equal(flightError({start,end:terms.quoteEnd},period),'');
 assert.match(flightError({start:'2027-04-18',end:terms.quoteEnd},period),/pricing tier/);
 assert.match(flightError({start,end:'2027-05-03'},period),/pricing tier/);
 const end=endForWeeks(start,6,'M-F','News',period);
 assert.equal(end,terms.quoteEnd);
 assert.ok(planFlight({start,end},6,'M-F','News',previous,2,period).error);
 assert.equal(flightError({start:'2027-04-12',end:'2027-06-06'},terms),'');
});

test('radio weeks use eligible run days after moving outside a proposed window',()=>{
 const flight={start:'2027-06-05',end:'2027-06-18'};
 assert.deepEqual(flightSlots(flight,'M/W/F','Morning'),['2027-06-07','2027-06-14']);
 const plan=planFlight(flight,2,'M/W/F','Morning',{'2027-04-19':6,'2027-04-26':6},12,terms);
 assert.deepEqual(plan.weekly,{'2027-06-07':6,'2027-06-14':6});
 assert.equal(plan.total,12);
 assert.ok(flightError({start:flight.end,end:flight.start}));
});

test('a date-only change retains skipped weeks and variable spot counts when they fit',()=>{
 const schedule={'2027-04-19':2,'2027-05-03':3};
 assert.deepEqual(planFlight({start,end:'2027-05-20'},2,'M-F','News',schedule,5).weekly,schedule);
});

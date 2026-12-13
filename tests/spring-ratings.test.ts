import test from 'node:test';
import assert from 'node:assert/strict';
import {spring} from '../app/campaign/workbook/spring';
const row={station:'KXYZ-FM',slot:'M-F 7a-8a',demo:'Adults 35-64',people:5000,period:'2026-03',book:'TEST Metro | Nielsen Radio March 2026'};
const line={placement:'KXYZ-FM · M-F 7-8A',group:'Radio',spots:10,gross:50000};
test('Spring pricing rejects wrong demo, wrong year, other books, conflicts and gaps',()=>{
 const fall={...row,period:'2026-09',book:'TEST Metro | Nielsen Radio September 2026',people:12000};
 assert.equal(spring([row,row,fall],2027,line).cpm,'$10.00');
 for(const rows of [[fall],[{...row,demo:'Adults 25-54'}],[{...row,book:fall.book}],[row,{...row,people:4000}],[{...row,station:'KABC-FM'}]]){
  assert.equal(spring(rows,2027,line).cpm,'Pending');
 }
 assert.equal(spring([row],2028,line).imps,undefined);
 assert.equal(spring([row],2027,{...line,placement:'KXYZ-FM · M-F 7-9A'}).imps,undefined);
});
test('Comscore matches require an exact book, program and time',()=>{
 const tv={...row,station:'KXYZ',program:'City News at 6PM',slot:'Mo-Fr 6:00p-6:30p',book:'CS-Mar/2026',demo:'CS-A35-64'};
 const spot={...line,group:'TV',placement:'KXYZ-NBC · City News · M-F 6P'};
 assert.equal(spring([tv],2027,spot).cpm,'$10.00');
 for(const change of [{book:'Comscore'},{slot:'Sat 6:00p-6:30p'},{program:'Nightly News'}])assert.equal(spring([{...tv,...change}],2027,spot).imps,undefined);
});
test('Station trends compare full weekday books separately from pricing',()=>{
 const clock=(h:number)=>(h%12||12)+(h<12?'a':'p');
 const mar=Array.from({length:13},(_,i)=>({...row,slot:'M-F '+clock(6+i)+'-'+clock(7+i)}));
 const sep=mar.map(r=>({...r,period:'2026-09',book:'TEST Metro | Nielsen Radio September 2026',people:4000}));
 const value=spring([...mar,...sep],2027,line);
 assert.match(value.trend,/down 20%/);
 assert.equal(value.cpm,'$10.00');
 assert.match(spring([...mar,...sep.slice(1)],2027,line).trend,/insufficient/);
});

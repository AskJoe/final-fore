import test from 'node:test';
import assert from 'node:assert/strict';
import {continuousWindow,spring} from '../app/campaign/workbook/spring';
const period='Nielsen Radio Spring 2026 (less than 1 year standard)';
const line={placement:'KXYZ-FM · M-F 7–10 a.m.',group:'Radio',spots:49,gross:245000};
const rows=[2400,3000,3600].map((people,i)=>({station:'KXYZ-FM',slot:'M-F '+(7+i)+'a-'+(8+i)+'a',people,period,book:'TEST Metro | '+period,demo:'Adults 35-64'}));
const mar=rows.map((r,i)=>({...r,period:'2026-03',book:'TEST Metro | Nielsen Radio March 2026 (January - March)',people:[6600,3200,4100][i]}));
test('Radio uses a single prior Spring book only when March is unavailable',()=>{
 const result=spring(rows,2027,line);
 assert.equal(result.imps,147000);
 assert.equal(result.basis,'Nielsen · Spring 2026 · A35-64');
 assert.equal(spring([...rows,...mar],2027,line).imps,227033);
 assert.equal(spring([...rows,...mar],2027,line).cpm,'$10.79');
 assert.equal(spring([...rows,...mar.slice(1)],2027,line).cpm,'Pending');
 assert.equal(spring(rows,2028,line).cpm,'Pending');
 assert.equal(spring(rows,2027,{...line,group:'TV'}).cpm,'Pending');
});
test('No traffic share, pooled ratings, conflicts, fall or mixed demographics as fallback',()=>{
 for(const change of [{period:'SP26/FA25'},{book:'DTS AutoStage March 2026'},{period:'2026-09',book:'TEST Metro | Nielsen Radio September 2026'},{demo:'Adults 25-54'},{book:'TEST Metro | Nielsen Radio Spring 2026 / Fall 2025'}])
  assert.equal(spring(rows.map(r=>({...r,...change})),2027,line).imps,undefined);
 assert.equal(spring([...rows,{...rows[0],people:8000}],2027,line).imps,undefined);
});
test('Whole radio windows include weak intervening hours and flag one-hour proposals',()=>{
 assert.ok(continuousWindow(line.placement));
 assert.ok(continuousWindow('KXYZ-FM · M-F 11 a.m.–1 p.m.'));
 assert.ok(!continuousWindow('KXYZ-FM · M-F 7–8 and 9–10 a.m.'));
 assert.ok(!continuousWindow('KXYZ-FM · M-F 7-8A'));
});

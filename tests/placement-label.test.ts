import test from 'node:test';
import assert from 'node:assert/strict';
import { placementLabel } from '../lib/orders/placement-label';

const line = Object.freeze({marketId:'epic3-boise',station:'KTVB-NBC',media:'TV' as const,program:'M-F 5:30P News',days:'M-F'});
test('station and exact slot identify Nightly News without rewriting the buy',()=>{
  assert.equal(placementLabel(line,2027),'NBC Nightly News · M-F 5:30P');
  assert.equal(placementLabel(line,2026),line.program);
  for(const change of [{media:'Radio' as const},{station:'KXAN-NBC'},{marketId:'other'},{days:'SA'},{program:'Edited'}]){
    const other={...line,...change};
    assert.equal(placementLabel(other,2027),other.program);
  }
});
test('an ambiguous Sunday slot retains its time and gets a visible warning',()=>{
  const other={...line,marketId:'epic3-denver',station:'KUSA-NBC',days:'SU',program:'SU 5P News'};
  assert.equal(placementLabel(other,2027),'SU 5P News · Title unverified');
});
test('submitted title and schedule stay together and manual edits win',()=>{
  const program='NBC NIGHLTY NEWS',days='Mo-Fr 5:30p-6:00p';
  const fresh={...line,station:'KSEE',marketId:'epic3-fresno',program,days,source:{kind:'broadcast' as const,id:'test',label:'Submission',facts:[{label:'Program',value:program},{label:'Schedule',value:days}]}};
  assert.equal(placementLabel(fresh,2027),'NBC Nightly News · '+days);
  assert.equal(placementLabel({...fresh,program:'Edited'},2027),'Edited');
});

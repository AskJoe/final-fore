import test from 'node:test';
import assert from 'node:assert/strict';
import {orderLineCharges, splitInclusiveBudget} from '../lib/orders/metrics';
import {newLine, project, type Placement} from '../app/campaign/workbook/model';

const digital:Placement={group:'Digital',vendor:'Vendor',placement:'Display',net:true,
  amount:258750,rate:0,cpm:5,days:'M-Su',start:'2027-03-08',end:'2027-05-30',
  weeks:'',audience:0,terms:'',format:'Display'};

test('charges and workbook edits apply 15% to media and add the fee once',()=>{
  const line=newLine('1',digital);
  assert.deepEqual([line.net,line.fee,line.amount],[225000,33750,258750]);
  const edited=project(line,{amount:316250});
  assert.deepEqual([edited.net,edited.fee,edited.amount],[275000,41250,316250]);
  const entered={amount:225000,quantity:null,rate:null,noCharge:false,feeBasisPoints:1500};
  assert.deepEqual(orderLineCharges(entered),{media:225000,fee:33750,due:258750});
  assert.equal(orderLineCharges({...entered,feeBasisPoints:null}).fee,0);
  assert.equal(newLine('2',{...digital,net:false}).fee,0);
  const tv=newLine('3',{...digital,group:'TV',net:false,rate:20000,weeks:'1 2'});
  assert.deepEqual([tv.spots,tv.fee,tv.amount],[3,0,60000]);
});

test('fractional media cents keep fixed budgets intact in orders and previews',()=>{
  for(const cap of [426937,187852,130000,978500]){
    const raw=cap/1.15;
    const media=Math.round(raw),fee=Math.round(raw*0.15);
    assert.notEqual(Math.round(media*0.15),fee);
    const charges=orderLineCharges({amount:media,quantity:null,rate:null,noCharge:false,
      feeBasisPoints:1500,inclusiveCapCents:cap});
    assert.deepEqual(charges,{media,fee,due:cap});
    const preview=project(newLine('1',digital),{amount:cap});
    assert.deepEqual([preview.net,preview.fee,preview.amount],[media,fee,cap]);
  }
  for(let cap=0;cap<10000;cap++){
    const {base,fee}=splitInclusiveBudget(cap,1500);
    assert.equal(fee,Math.round((cap/1.15)*0.15));
    assert.equal(base+fee,cap);
  }
});

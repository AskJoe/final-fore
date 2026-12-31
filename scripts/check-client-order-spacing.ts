// Run with node --import tsx scripts/check-client-order-spacing.ts (Chromium and Poppler).
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {renderOrderPdf} from '../lib/orders/pdf';
import type {PrintOrder} from '../lib/orders/print-markup';

const order={clientName:'Topco',number:'LOCAL-PRINT',date:'2026-12-30',buyer:'',buyerEmail:'',terms:'Upon Invoice Receipt',vendor:'',rep:'',billing:'',notes:'',start:'2027-03-01',end:'2027-04-11'};
const fixture=(count:number):PrintOrder=>({...order,lines:Array.from({length:count},(_,i)=>({
  id:String(i),marketId:'epic3-oklahoma-city',media:'TV',station:'KWTV',program:'News at 6 PM',
  days:'M-F 6-6:30P',format:':30',start:order.start,end:order.end,rate:10000,quantity:6,
  amount:null,impressions:60000,noCharge:false,notes:''
}))});

async function measure(count:number) {
  const pdf=await renderOrderPdf(fixture(count),{'epic3-oklahoma-city':'Oklahoma City'},true);
  const html=execFileSync('pdftotext',['-bbox','-','-'],{input:pdf,encoding:'utf8'});
  assert.equal(html.match(/<page /g)?.length,1,'Expected one Letter page for '+count+' rows');
  const words=[...html.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="[\d.]+" yMax="([\d.]+)">([^<]+)<\/word>/g)];
  function box(label:string) {
    const word=words.find(w=>w[4]===label);
    assert.ok(word,'Missing '+label);
    return {left:Number(word[1]),top:Number(word[2]),bottom:Number(word[3])};
  }
  const legal=box('Please');
  assert.ok(box('Signature').bottom<792 && box('Date').bottom<792);
  return {margin:legal.left,gap:legal.top-box('MEDIA:').bottom};
}

async function main() {
  const normal=await measure(4);
  for (const count of [30,31]) {
    const long=await measure(count);
    assert.ok(long.margin<normal.margin,'Long orders should reclaim outer margins');
    // Chromium rounds text baselines to device pixels at the 90% print scale.
    assert.ok(normal.gap>10 && Math.abs(normal.gap-long.gap)<1,'Preserve the legal paragraph gap');
    console.log('One page each, in points', {count,normal,long});
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});

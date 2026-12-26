// Paid history and rep submissions stay separate from the order's applied cost.
const impressions=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const cpm=(price,count)=>price!=null&&count>0?Math.round(price*1000/count):null;
const change=(a,b)=>a!=null&&b!=null?a-b:null;
export function comparison(r,year,usd){
 const saved=r.source==='saved';
 const price=saved?r.repRate:r.rate;
 const audience=saved?r.repImpressions:r.submitted??r.quotedImpressionsPerSpot;
 const count=r.medium==='Radio'&&audience===1?null:audience;
 const paid=r.comparisonPaid?.rate??r.priorRate;
 const priorCount=r.comparisonPaid?.impressionsPerSpot??r.priorImpressionsPerSpot;
 const priorCpm=r.comparisonPaid?.cpm??r.priorCpm;
 const prior=priorCpm!=null?Math.round(priorCpm):cpm(paid,priorCount);
 const submitted=cpm(price,count);
 const money=value=>value==null?'—':usd(value,true);
 const metric=(label,value,up=false)=>'<span'+(up?' class="increased"':'')+'><small>'+label+'</small><strong>'+value+'</strong></span>';
 const group=(label,rate,audience,cost)=>metric(label,money(rate))+
  metric('Imps/spot',audience>0?impressions.format(audience):'—')+metric('CPM',money(cost));
 const rateDelta=change(price,paid),cpmDelta=change(submitted,prior);
 const delta=(label,value,up)=>metric(label,(value>0?'+':'')+money(value),value!=null&&up);
 return '<div class="rateComparison" aria-label="Paid and submitted amounts per spot">'+
  '<div class="paid">'+group((year-1)+' paid',paid,priorCount,prior)+'</div>'+
  '<div class="quoted">'+group(year+' quote',price,count,submitted)+'</div>'+
  '<div class="changes" title="Rep quote minus prior year paid">'+delta('Δ / spot',rateDelta,rateDelta>0)+delta('Δ CPM',cpmDelta,cpmDelta>0||rateDelta>0)+'</div></div>';
}

export function negotiationRows({list,editor,year,offers,esc,usd,identity,pick,proposedRate,localTarget,draftKey,afterSave}){
 const drafts=editor.rateDrafts??new Map();
 let saving=null;
 const lineId=r=>pick(r).original.id;
 const keyFor=draftKey??lineId;
 const initialRate=r=>localTarget(r)??r.negotiation?.target??r.approvedRate;
 const value=r=>initialRate(r)==null?'':(initialRate(r)/100).toFixed(2);
 function parseRate(value){
  const raw=value.trim();
  if(!raw)return null;
  if(!/^\$?(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d{1,2})?$/.test(raw))return NaN;
  return Math.round(Number(raw.replace(/[$,]/g,''))*100);
 }
 const approved=(r,rate)=>r.approvedRate!=null&&parseRate(rate)===r.approvedRate;
 function fields(r){
  const draft=drafts.get(keyFor(r)),rate=draft?.rate??value(r);
  const target=proposedRate(r);
  const name=esc(identity(r)),note=esc(draft?.note??r.negotiation?.note??'');
  const hint=target!=null?'Target '+usd(target):'0.00';
  const done=approved(r,rate);
  return '<div class="deal" role="group" aria-label="Negotiation for '+name+'">'+
   '<textarea rows="1" maxlength="5000" aria-label="Negotiation note for '+name+'" placeholder="Add note" title="'+(note||'Internal negotiation note')+'">'+note+'</textarea>'+
   '<label class="dealRate"><span>'+year+' negotiated</span><b>$</b><input type="text" inputmode="decimal" autocomplete="off" aria-label="'+year+' negotiated rate per spot for '+name+'" placeholder="'+esc(hint)+'" value="'+esc(rate)+'"></label>'+
   '<button type="button" class="link draftSave" title="Save note and proposed rate without approval" '+(!draft?'disabled':'')+'>Save</button>'+
   (lineId(r)?'<button type="button" class="confirmRate" data-approved="'+done+'" title="Approve a verified rate for this placement and flight" '+(done||!rate?'disabled':'')+'>'+(done?'Approved':'Approve')+'</button>':'')+
   '<div class="dealMessage" role="alert" hidden><span></span><button type="button" aria-label="Dismiss message">×</button></div></div>';
 }
 const offer=box=>offers[Number(box.closest('[data-id]').dataset.id)];
 function update(box){
  const r=offer(box),key=keyFor(r),rate=box.querySelector('input').value,note=box.querySelector('textarea').value;
  const edited=rate!==value(r)||note!==(r.negotiation?.note??'');
  box.querySelector('textarea').title=note||'Internal negotiation note';
  if(edited)drafts.set(key,{rate,note});else drafts.delete(key);
  editor.onEditing(drafts.size>0);
  box.querySelector('.draftSave').disabled=!edited;
  const button=box.querySelector('.confirmRate'),done=approved(r,rate);
  box.querySelector('.dealMessage').hidden=true;
  if(!button)return;
  button.disabled=done||!rate.trim();
  button.dataset.approved=String(done);
  button.textContent=done?'Approved':'Approve';
 }
 list.addEventListener('input',event=>{
  const box=event.target.closest('.deal');
  if(box)update(box);
 });
 list.addEventListener('keydown',event=>{
  const box=event.target.closest('.deal');
  if(!box||event.key!=='Escape'||saving)return;
  event.stopPropagation();
  const r=offer(box);
  box.querySelector('input').value=value(r);
  box.querySelector('textarea').value=r.negotiation?.note??'';
  update(box);
 });
 list.addEventListener('click',async event=>{
  const button=event.target.closest('.deal button');
  if(!button||saving)return;
  const box=button.closest('.deal'),message=box.querySelector('.dealMessage');
  if(message.contains(button)){message.hidden=true;return}
  const fail=text=>{
   message.querySelector('span').textContent=text;
   message.hidden=false;
  };
  const r=offer(box),key=keyFor(r),raw=box.querySelector('input').value.trim();
  const note=box.querySelector('textarea').value;
  const approve=button.classList.contains('confirmRate');
  const rate=parseRate(raw);
  if((raw||approve)&&(!rate||rate>100000000))
   return fail('Enter a positive dollar rate up to $1,000,000 with at most two decimal places.');
  const change=approve?{kind:'rate',lineId:lineId(r),rate,note}:{kind:'negotiation',lineId:lineId(r),target:approved(r,raw)?null:rate,note};
  saving=key;
  editor.onEditing(true);
  list.inert=true;
  const label=button.textContent;
  button.textContent=approve?'Checking…':'Saving…';
  message.hidden=true;
  try{
   const error=await editor.saveBroadcast(change,r);
   if(error){fail(error);return}
   drafts.delete(key);
   afterSave?.(r);
  }catch{fail('Could not save this placement. Check the order and try again.')}
  finally{
   saving=null;
   list.inert=false;
   button.textContent=label;
   editor.onEditing(drafts.size>0);
  }
 });
 return fields;
}

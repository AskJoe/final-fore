// Draft edits are isolated by market. Issuing an order always requires an explicit action.
let orderWorking=false;
const orderLocked=m=>!!m?.locked;
const orderNumber=m=>m.changes?.number??m.number??'';
const orderDirty=m=>Object.keys(m.changes).length>0||pool(m).some(r=>line(r).on!==!!r.lineId||line(r).on&&(line(r).edited||priceChanged(r)));
function startWorkbook(){
 for(const m of markets)m.changes={};
 window.addEventListener('hashchange',render);
 window.addEventListener('beforeunload',event=>{
  if(orderWorking||saveJobs.size||markets.some(m=>orderDirty(m))){event.preventDefault();event.returnValue=true}
 });
 render();
}
async function sendRequest(url,payload){
 const response=await fetch(url,payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{});
 if(!response.ok)throw Error((await response.json().catch(()=>null))?.error||'Unable to load the order. Check your session.');
 if(response.headers.get('content-type')?.startsWith('application/pdf'))return response.blob();
 return response.json();
}
function requestChange(m,payload){
 return sendRequest('/campaign/region?campaignId='+encodeURIComponent(boot.id),{...payload,market:m.id,id:m.orderId,revision:m.revision});
}
const orderCommand=(m,action,extra={})=>sendRequest('/api/orders?view=regional',{action,id:m.orderId,expectedRevision:m.revision,operationId:crypto.randomUUID(),...extra});
function captureOrder(m){
 const lines=scheduleRows(m).map(r=>{
  const s=line(r),f=facts(r);
  const weekly=!digital(r)&&!fixed(r)&&(s.edited||!r.lineId&&!r.restore)?weeklyCounts(r):undefined;
  return {lineId:r.lineId,restore:r.restore,media:r.media,source:r.sourceKey,start:r.quoteStart||(s.flight&&r.start)||f.start,end:r.quoteEnd||(s.flight&&r.end)||f.end,
   flightEdit:s.flight?true:undefined,
   scheduleStart:f.start,scheduleEnd:f.end,
   rate:fixed(r)?r.order.rate:f.rate??null,total:f.total,weekly,approval:fieldRate(r)!=null?r.sharedQuote?.key??r.key:undefined};
 });
 return {lines,removed:pool(m).filter(r=>r.lineId&&!line(r).on).map(r=>r.lineId),header:m.changes};
}
function editHeader(m,official=false,review){
 const fields={base:'Order number',version:'Version'};
 if(!official)Object.assign(fields,{date:'Order date',buyer:'Buyer',buyerEmail:'Buyer email',billing:'Billing contact',terms:'Terms'});
 const current=scheduleLink.numberParts(orderNumber(m));
 const reusable=official&&!orderLocked(m)&&scheduleLink.unsentCopy(
  m.issues.map(i=>({...i,revision:i.version})),orderNumber(m));
 const header={...m.header,...m.changes,...(official||!current.base?m.proposedNumber:current)};
 const problems=official?m.issueProblems||[]:[];
 const types={version:'number',date:'date',buyerEmail:'email'};
 const title=official?'Finalize & Download':'Order details';
 dialog(title+' · '+m.title,'<form id="orderDetails">'+
  (review?buyerReport(review):'')+
  (problems.length?'<div class="orderWarnings"><strong>Resolve before finalizing</strong><ul>'+problems.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul></div>':'')+
  Object.entries(fields).map(([key,label])=>
  '<label>'+label+'<input name="'+key+'" type="'+(types[key]||'text')+'" value="'+esc(header[key]??'')+'" '+
   (key==='version'?'min="1" step="1" '+(official&&!m.issues.length?'readonly ':''):'')+(official||key==='base'||key==='version'?'required':'')+'></label>').join('')+
  (official&&!m.issues.length?'<label class="externalFirst"><input type="checkbox" name="externalFirst">The first version was sent outside the app. Use V2.</label>':'')+
  (reusable?'<label class="externalFirst"><input type="checkbox" name="reissueId" value="'+esc(reusable.id)+'">I confirm this order has not been sent. Keep '+esc(reusable.number)+' and archive the earlier PDF.</label>':'')+
  '<div><strong id="numberPreview"></strong><br><small>Version 1 has no suffix. Later versions use -V2, -V3 and so on. '+
   (official?'This finalizes the order and downloads the PDF. No email is sent.':'Save keeps your edits. Preview downloads a copy. Neither changes the version.')+'</small></div>'+
  '<div class="bar"><button type="button" data-act="cancel">Cancel</button><button class="primary">'+(official?title:'Apply details')+'</button></div></form>');
 const form=$('#orderDetails');
 const showNumber=()=>{
  const {base,version}=form.elements;
  if(reusable){
   const keep=form.elements.reissueId.checked;
   if(keep!==version.readOnly){
    const selected=keep?current:header;
    base.value=selected.base;version.value=String(selected.version);
    base.readOnly=version.readOnly=keep;
   }
  }
  if(form.elements.externalFirst)version.value=form.elements.externalFirst.checked?'2':'1';
  if(official)form.querySelector('.primary').disabled=!!problems.length;
  base.setCustomValidity('');
  try{
   const number=scheduleLink.clientVersionNumber(base.value,Number(version.value));
   $('#numberPreview').textContent=(!official&&!m.issues.length&&/^draft-/i.test(orderNumber(m))?'DRAFT-':'')+number;
  }catch(error){base.setCustomValidity(error.message);$('#numberPreview').textContent=error.message}
 };
 form.oninput=showNumber;showNumber();
 form.onsubmit=e=>{
  e.preventDefault();
  if(official&&form.querySelector('.primary').disabled)return;
  const {base,version,...fields}=Object.fromEntries(new FormData(form));
  const number=$('#numberPreview').textContent;
  if(official&&!fields.reissueId&&m.issues.some(i=>i.number.toLowerCase()===number.toLowerCase())){
   form.elements.version.setCustomValidity(reusable?'Check the unsent confirmation to keep this number, or choose a new version.':'This version is already in the PDF history. Choose another version.');
   form.reportValidity();form.elements.version.setCustomValidity('');return;
  }
  modal.close();
  if(official)return void performOrder(m,'official',null,{base,version:Number(version),externalFirst:fields.externalFirst==='on',reissueId:fields.reissueId});
  const changes=Object.fromEntries(Object.entries({...fields,number}).filter(([k,v])=>v!==m.header[k]));
  if(orderLocked(m)){
   if(Object.keys(changes).length)void performOrder(m,'edit',null,changes);
   return;
  }
  m.changes=changes;
  queueSchedule(m);jumpTo(m.id);
 };
}
function applyDigitalWorkbookPlan(m,planned){
 if(orderLocked(m)||orderDirty(m)||saveJobs.has(scheduleKey(m)))return;
 const placementKey=r=>[r.order?.station??r.station,r.order?.program??r.show].map(s=>s.trim().toLowerCase()).join('\u0000');
 const active=scheduleRows(m).filter(digital);
 const changes=planned.filter(r=>!line(r).on).map(r=>({
  placement:r,previous:active.filter(saved=>placementKey(saved)===placementKey(r)&&
   (saved.order?.start??saved.start)<=r.end&&(saved.order?.end??saved.end)>=r.start)
 }));
 if(!changes.length)return;
 if(changes.some(({previous})=>previous.length>1))return message('Review the overlapping digital placements before applying the workbook changes.');
 const rows=planned.map(r=>'<div class="bar"><span>'+esc(name(r))+'</span><strong>'+money(rateOf(r))+'</strong></div>').join('');
 dialog('Apply workbook digital plan · '+m.title,rows+
  '<p>This updates the listed digital placements in the saved draft.</p>'+
  '<div class="bar"><button type="button" data-act="cancel">Cancel</button>'+
  '<button type="button" class="primary" id="saveDigitalWorkbookPlan">Apply and save draft</button></div>');
 $('#saveDigitalWorkbookPlan').onclick=()=>{
  modal.close();
  if(orderLocked(m)||orderDirty(m)||saveJobs.has(scheduleKey(m)))return;
  for(const {placement,previous:[prior]} of changes){
   if(prior){
    line(prior).on=false;
    placement.pos=prior.pos;
   }
   const state=line(placement);
   state.on=true;
   state.scheduled=true;
  }
  void performOrder(m,'save');
 };
}
function confirmDigitalTerms(m,terms){
 if(orderLocked(m)||orderDirty(m)||saveJobs.has(scheduleKey(m)))return;
 const rows=terms.map(q=>'<div class="bar"><div><strong>'+esc(q.program)+'</strong><br><small>'+
  esc(q.vendor)+' · '+money(q.originalCpm)+' net CPM · '+num(q.imps)+' impressions</small></div>'+
  '<div><strong>'+money(q.total)+'</strong><br><small>'+money(q.net)+' net + '+money(q.fee)+' fee</small></div></div>').join('');
 dialog('Verified digital terms · '+m.title,rows+
  '<div class="bar"><button type="button" data-act="cancel">Cancel</button>'+
  '<button type="button" class="primary" id="saveDigitalTerms">Apply and save draft</button></div>');
 $('#saveDigitalTerms').onclick=()=>{
  modal.close();
  if(orderLocked(m)||orderDirty(m)||saveJobs.has(scheduleKey(m)))return;
  void performOrder(m,'digitalTerms',null,terms);
 };
}
const pendingOrderEdits=()=>orderWorking||saveJobs.size||markets.some(m=>orderDirty(m));
function reviewWorkbookDrafts(){
 if(pendingOrderEdits())return message('Save pending edits before reviewing workbook drafts.');
 dialog('Review workbook drafts',
  '<p>Choose the reviewed December 30 Weed Man draft file. This updates Austin and Oklahoma City schedules and selected digital lines. Mid broadcast stays unchanged.</p>'+
  '<label>Workbook draft file <input type="file" accept=".json" id="draftFile"></label>'+
  '<div id="draftReview" class="choices"></div><p role="status" id="draftStatus"></p>'+
  '<div class="bar"><button data-act="cancel">Cancel</button><button class="primary" id="saveDraftImport" disabled>Save reviewed drafts</button></div>',true);
 const file=$('#draftFile'),review=$('#draftReview'),state=$('#draftStatus'),save=$('#saveDraftImport');
 const send=(plan,action)=>requestChange({orderId:plan.orderId,id:plan.market,revision:plan.revision},{plan,action});
 let plans=[];
 file.onchange=async()=>{
  save.disabled=true;file.disabled=true;review.textContent='';plans=[];
  try{
   const input=file.files[0];
   if(!input||input.size>250000)throw Error('Select the reviewed draft file.');
   const list=JSON.parse(await input.text());
   if(!Array.isArray(list)||!list.length||list.length>12||new Set(list.map(p=>p.market)).size!==list.length)
    throw Error('Review the workbook market list.');
   for(let i=0;i<list.length;i+=3){
    state.textContent='Checking budgets and schedules…';
    const batch=list.slice(i,i+3);
    const summaries=await Promise.all(batch.map(p=>send(p,'reviewWorkbookDraft')));
    if(!file.isConnected)return;
    for(const s of summaries){
     const row=document.createElement('p');
     row.textContent=s.title+' · '+s.spots+' spots · '+money(s.digital)+' digital · '+money(s.total)+' order';
     review.append(row);
    }
   }
   state.textContent=list.length+' drafts ready. Imported rows require verified terms before issuance.';
   plans=list;save.disabled=false;
  }catch(e){state.textContent=e.message}
  finally{file.disabled=false}
 };
 save.onclick=async()=>{
  if(!plans.length||pendingOrderEdits())return;
  orderWorking=true;app.inert=true;file.disabled=true;
  const prevent=e=>e.preventDefault();
  modal.addEventListener('cancel',prevent);
  for(const b of modal.querySelectorAll('button'))b.disabled=true;
  let count=0;
  try{
   for(const p of plans){
    state.textContent='Saving '+p.tab+' · '+count+' of '+plans.length+' saved';
    await send(p,'saveWorkbookDraft');count++;
   }
   state.textContent='Saved '+count+' of '+plans.length+' drafts. Reload to open the updated orders.';
  }catch(e){state.textContent='Saved '+count+' of '+plans.length+'. '+e.message}
  finally{
   orderWorking=false;save.textContent='Reload orders';save.disabled=false;
   save.onclick=()=>location.reload();
   modal.addEventListener('close',()=>modal.removeEventListener('cancel',prevent),{once:true});
  }
 };
}
async function reviewCampaignFees(button){
 if(pendingOrderEdits())return message('Save any order edits before reviewing campaign fees.');
 button.disabled=true;
 try{
  const reviewed=await sendRequest('/campaign/region?'+new URLSearchParams({campaignId:boot.id,feeReview:1}));
  if(!button.isConnected)return;
  if(!reviewed.length)return message('No 15% fees need conversion to net media.');
  const locked=reviewed.filter(m=>m.locked);
  const count=reviewed.reduce((n,m)=>n+m.count,0);
  const fee=reviewed.reduce((n,m)=>n+m.newFee,0);
  const rows=reviewed.map(m=>'<li>'+esc(m.title)+' · '+m.count+' · '+money(m.oldFee)+' → '+money(m.newFee)+'</li>').join('');
  dialog('Review 15% fees on net media',
   '<p>'+count+' existing fee lines in '+reviewed.length+' markets. Placement and order totals stay the same. Net media equals the line total divided by 1.15. YouTube impressions use the revised net media.</p>'+
   '<p><strong>Revised fees '+money(fee)+'</strong></p>'+
   '<details><summary>Fees by market</summary><ul>'+rows+'</ul></details>'+
   (locked.length?'<p>Issued orders need a draft revision before fees can change.</p>':'')+
   '<p id="campaignFeeProgress" role="status"></p><div class="bar">'+
   '<button type="button" data-act="cancel">Cancel</button>'+
   '<button type="button" class="primary" id="applyCampaignFees" '+(locked.length?'disabled':'')+'>Apply and save fees</button></div>');
  $('#applyCampaignFees').onclick=()=>void saveCampaignFees(reviewed);
 }catch(error){message(error.message)}
 finally{button.disabled=false}
}
async function saveCampaignFees(reviewed){
 if(pendingOrderEdits())return message('Save any order edits before applying campaign fees.');
 orderWorking=true;app.inert=true;
 const preventClose=event=>event.preventDefault();
 modal.addEventListener('cancel',preventClose);
 for(const button of modal.querySelectorAll('button'))button.disabled=true;
 let saved=0,failed='';
 try{
  for(let i=0;i<reviewed.length&&!failed;i+=2){
   $('#campaignFeeProgress').textContent='Saved '+saved+' of '+reviewed.length+' markets…';
   const batch=reviewed.slice(i,i+2);
   const results=await Promise.allSettled(batch.map(m=>requestChange(m,{action:'applyBudgetFees'})));
   for(const [index,result] of results.entries()){
    const reviewedMarket=batch[index];
    if(result.status==='rejected'){
     failed=reviewedMarket.title+' · '+result.reason.message;
     continue;
    }
    const local=markets.find(m=>m.id===reviewedMarket.id);
    if(local?.ready)applySaved(local,result.value);
    saved++;
   }
  }
 }finally{
  orderWorking=false;app.inert=false;
  modal.removeEventListener('cancel',preventClose);modal.close();
  jumpTo(focusMarket);
  message('Saved fees on net media in '+saved+' of '+reviewed.length+' markets.'+(failed?' '+failed:''));
 }
}
function orderControls(m){
 const bar=$('#orderControls');
 if(!bar)return;
 bar.hidden=!m;
 if(!m)return;
 if(!m.orderId){
  bar.onclick=null;
  bar.innerHTML='<span>'+(m.ambiguous?'Check order ownership before saving.':'Schedule preview · Set up the market order to save or download.')+'</span>';
  return;
 }
 const dirty=orderDirty(m),locked=orderLocked(m);
 const planned=m.planningRows?.filter(r=>r.midDigitalPlan)??[];
 const amendments=m.digitalAmendments?.filter(q=>m.placements?.some(o=>o.id===q.replacesLineId&&o.sourceId!==q.id))??[];
 const showPlan=!locked&&planned.some(r=>!line(r).on);
 const historyLabel=m.issues.every(i=>i.sent)?'Sent PDFs':'Issued PDFs';
 const state=locked?(m.sent?'Sent':'Ready to send'):dirty?'Unsaved changes':m.issues.length?'Editing':'Draft';
 const action=(key,label,disabled=false,cls='')=>'<button type="button" data-order-action="'+key+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 bar.innerHTML='<div class="orderIdentity"><b>'+esc(orderNumber(m)||'Unassigned')+'</b><span class="'+(locked?'sentStatus':dirty?'dirtyStatus':'')+'">'+state+'</span></div>'+
  '<div class="orderActions">'+(showPlan?action('workbookDigital','Apply workbook digital plan',dirty,'btn'):'')+
   (!locked&&boot.budgetFeeReview&&m.displayEstimate?action('recalculateDisplay','Recalculate Core Display',dirty,'btn'):'')+
   (!locked&&amendments.length?action('digitalTerms','Review verified digital terms',dirty,'btn'):'')+
   (locked?action('edit','Edit',false,'btn'):'')+action('details','Order details')+
   action('save','Save',locked,'btn')+
   (locked&&!m.sent?action('sent','Mark sent',false,'btn'):'')+
   action('review',locked?'Review &amp; approval':'Review order',dirty,'btn')+action('pdf','Preview',false,'btn')+action('official','Finalize &amp; Download',dirty,'primary')+
   (m.issues.length?action('history',historyLabel):'')+'</div>';
 bar.onclick=e=>{
  const key=e.target.closest('[data-order-action]')?.dataset.orderAction;
  if(!key)return;
  if(key==='workbookDigital')return applyDigitalWorkbookPlan(m,planned);
  if(key==='digitalTerms')return confirmDigitalTerms(m,amendments);
  if(key==='recalculateDisplay'){
   const estimate=m.displayEstimate;
   const current=m.placements.find(p=>p.id===estimate.id);
   dialog('Core Display · '+m.title,'<p>'+money(current.total)+' at '+money(estimate.cpm)+' CPM</p>'+
    '<p>'+num(current.imps)+' → '+num(estimate.impressions)+' estimated impressions. All budgets and spots stay the same.</p>'+
    '<div class="bar"><button data-act="cancel">Cancel</button><button class="primary" id="saveEstimate">Save impressions</button></div>');
   $('#saveEstimate').onclick=()=>{
    modal.close();
    if(!orderDirty(m)&&!orderLocked(m)&&m.displayEstimate===estimate)void performOrder(m,key);
   };
   return;
  }
  if(key==='review'||key==='official')return void reviewOrderFile(m,key);
  if(key==='details')return editHeader(m);
  if(key==='history'){
   dialog(historyLabel+' · '+m.title,m.issues.slice().sort((a,b)=>b.version-a.version).map((item,index)=>'<div class="bar"><div><b>'+esc(item.number)+'</b> '+(index===0?'Latest':'Archived')+'<br><small>'+new Date(item.at).toLocaleString('en-US')+'</small></div><button data-version="'+item.version+'">Download PDF</button></div>').join(''));
   for(const button of modal.querySelectorAll('[data-version]'))button.onclick=()=>performOrder(m,'pdf',m.issues.find(i=>i.version===Number(button.dataset.version)));
   return;
  }
  if(key==='sent'){
   if(!m.issueId)return;
   dialog('Mark '+orderNumber(m)+' as sent?', '<form id="sentForm"><p>Record a previous send of this PDF. No email will be sent.</p><label>Recipient<input name="recipient" required maxlength="320"></label><label>Sent at<input name="when" type="datetime-local" required></label><div class="bar"><button type="button" data-act="cancel">Cancel</button><button class="primary">Mark sent</button></div></form>');
   $('#sentForm').onsubmit=e=>{
    e.preventDefault();const form=new FormData(e.currentTarget),recipient=form.get('recipient').trim(),time=new Date(form.get('when'));
    if(!recipient||!(time<=new Date()))return message('Enter the recipient and a past send time.');
    modal.close();performOrder(m,'sent',null,{recipient,sentAt:time.toISOString(),note:''});
   };
   return;
  }
  performOrder(m,key);
 };
}
function showSavedDigitalTerms(m,result,terms){
 const replacements=new Set(terms.map(q=>q.replacesLineId));
 for(const old of scheduleRows(m).filter(r=>replacements.has(r.lineId))){
  const saved=result.placements.find(o=>o.id===old.lineId);
  const updated=fromLine(m,saved,old.pos);
  updated.m=m;
  const state=line(old);
  plan.set(old.id,{...state,on:false,scheduled:false});
  delete old.lineId;
  delete old.order;
  if(m.scheduleOnly.includes(old)){
   m.scheduleOnly=m.scheduleOnly.filter(r=>r!==old);
   byId.delete(old.id);
  }
  m.scheduleOnly.push(updated);
  plan.set(updated.id,state);
  byId.set(updated.id,updated);
 }
 applySaved(m,result);
}
function applySaved(m,result,snapshot){
 const scheduled=snapshot?.rows??scheduleRows(m);
 const sent=new Set(scheduled);
 for(const r of pool(m))if(!sent.has(r)&&r.lineId){r.restore=r.lineId;r.origin="Removed";delete r.lineId}
 result.placements.forEach((o,i)=>{
  const r=scheduled[i];
  r.order=o;r.lineId=o.id;delete r.restore;delete r.origin;r.pos=i;
  const s=line(r);
  s.edited=!!snapshot&&(s.flight!==snapshot.flights?.[i]||s.weeks.some((v,j)=>v!==snapshot.weeks[i][j]));
  if(!s.edited)delete s.flight;
 });
 const changes=snapshot&&snapshot.changes!==m.changes?m.changes:{};
 Object.assign(m,result,{changes});
 try{sessionStorage.setItem(removedKey(m),JSON.stringify(pool(m).flatMap(r=>r.restore?[r.restore]:[])))}catch{}
}
function downloadOrderFile(file,number){
 if(!(file instanceof Blob)||!file.size)throw Error('The PDF is unavailable.');
 const link=document.createElement('a');
 link.href=URL.createObjectURL(file);link.download=scheduleLink.clientPdfFilename(number);
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function reflectIssue(m,result){
 const {lines,...header}=result.document;
 m.header=header;m.number=header.number;m.changes={};
 m.proposedNumber=scheduleLink.proposedNumber(result);
 m.revision=result.revision;
 m.locked=!!result.currentIssue;m.sent=!!result.currentIssue?.sent;m.issueId=result.currentIssue?.id;
 m.issues=result.issues.map(i=>({number:i.number,id:i.id,version:i.revision,at:i.issuedAt,sent:i.sent}));
}
async function performOrder(m,action,issue,send){
 if(orderWorking)return;
 if(action==='save'&&orderLocked(m))return;
 const pending=saveJobs.get(scheduleKey(m));
 if(pending){
  if(action==='save'){pending.error='';void flushJob(pending);showSaveState()}
  else message('Wait for your order changes to finish saving.');
  return;
 }
 // Autosave may finish between editing a field and clicking Save.
 if(action==='save'&&!orderDirty(m))return message('All order changes are saved.');
 orderWorking=true;app.inert=true;
 const progress=$('#orderProgress');
 if(progress)progress.textContent=action==='pdf'?'Preparing PDF…':'Saving…';
 let feedback='',issued=false;
 try{
  if(action==='pdf'){
   // Only the history picker requests archived bytes. Preview uses the current print layout.
   const issueId=issue?.id;
   const file=issueId?await sendRequest('/api/orders?'+new URLSearchParams({view:'issued-pdf',id:m.orderId,issueId})):
    !orderLocked(m)&&(orderDirty(m)||m.number!==m.header.number)?await requestChange(m,{action,...captureOrder(m)}):
    await sendRequest('/api/orders?'+new URLSearchParams({view:'saved-pdf',id:m.orderId,revision:m.revision}));
   downloadOrderFile(file,issue?.number||((orderNumber(m)||m.title)+'-preview'));
   return;
  }
  if(action==='official'){
   if(orderDirty(m))throw Error('Wait for your changes to finish saving.');
   const result=await orderCommand(m,'finalizeOrder',{versionDetails:send,newVersionFrom:m.issueId});
   if(!result.currentIssue)throw Error('Reload to check the order before trying again.');
   reflectIssue(m,result);issued=true;
   const file=await orderCommand(m,'recordDownload',{issueId:m.issueId});
   downloadOrderFile(file,m.number);
   feedback=m.number+' finalized and ready to send.';
  }else if(action==='edit'&&m.locked){
   reflectIssue(m,await orderCommand(m,'createRevision'));
   if(send){m.changes=send;queueSchedule(m)}
   feedback=m.number+' opened for editing.';
  }else if(action==='save'){
   applySaved(m,await requestChange(m,{action,...captureOrder(m)}));
   feedback='Order saved.';
  }else if(action==='recalculateDisplay'){
   const result=await requestChange(m,{action});
   const updated=result.placements.find(p=>p.id===m.displayEstimate.id);
   for(const r of scheduleRows(m))if(r.lineId===updated.id)r.order=updated;
   Object.assign(m,result,{displayEstimate:result.displayEstimate});
   feedback='Saved '+num(updated.imps)+' Core Display impressions.';
  }else if(action==='digitalTerms'){
   const result=await requestChange(m,{action:'applyDigitalTerms',quotes:send.map(q=>q.id)});
   showSavedDigitalTerms(m,result,send);
   feedback='Verified digital terms saved.';
  }else if(action==='sent'){
   if(!m.issueId)throw Error('Use Finalize & Download before recording a send.');
   reflectIssue(m,await orderCommand(m,'recordSend',{...send,issueId:m.issueId}));
   feedback='Order marked sent.';
  }
 }catch(error){feedback=(issued?m.number+' saved. Use Issued PDFs to download again. ':action==='sent'?'Send status unconfirmed. ':'')+error.message}
 finally{
  orderWorking=false;app.inert=false;
  if(progress)progress.textContent='';
  if(action!=='pdf'&&phase===2&&focusMarket===m.id){
   const pos=$('#orderScroller').scrollTop,y=$('#selectedList').scrollTop;
   jumpTo(m.id);$('#orderScroller').scrollTop=pos;$('#selectedList').scrollTop=y;
  }
  if(feedback)message(feedback);
 }
}

// Check the exact saved revision. Internal buyer notes never enter the client template.
function buyerReport(report){
 const {totals,errors,notes,intelligence,packages,programs}=report;
 const list=(heading,rows)=>rows.length?'<h3>'+heading+'</h3><ul>'+rows.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
 return '<div class="buyerReport"><b>Media '+money(totals.media)+' · Fees '+money(totals.fee)+' · Total '+money(totals.due)+
  (totals.budget!=null?' · Available '+money(totals.budget):'')+'</b>'+
  list('Resolve before finalizing',errors)+list('Buyer review',notes)+
  list('Options for buyer review · no changes applied',report.alternatives||[])+
  list('Station groups',packages.map(p=>p.group+' · '+p.stations.join(', ')+' · '+money(p.spend)+' scheduled'+
   (p.prior!=null?' · '+money(p.prior)+' prior year':'')+(p.minimum!=null?' · '+money(p.minimum)+' minimum':' · No confirmed minimum')+
   ' · '+p.detail+' ('+p.source+')'))+
  list('Client buying intelligence',intelligence.map(n=>n.station+' · '+n.kind+' · '+n.detail+' ('+n.source+', '+n.recorded+')'))+
  (programs.length?'<details><summary>Broadcast weeks, spots and CPM</summary>'+list('By program',programs.map(p=>
   p.station+' · '+p.program+' · '+(p.active??'Unknown')+' active weeks · '+(p.spots??'Unknown')+' spots · '+money(p.cpm)+' CPM'+
   (p.assigned?' · '+Object.entries(p.assigned).sort().map(([week,n])=>week.slice(5)+' × '+n).join(', '):'')))+'</details>':'')+
  (!errors.length?'<p>No blocking issues found. Confirm inventory with the station.</p>':'')+'</div>';
}
async function reviewOrderFile(m,mode){
 if(orderWorking||orderDirty(m)||saveJobs.has(scheduleKey(m)))return message('Save the order before review.');
 const revision=m.revision,issueId=m.issueId;
 const reviewUrl='/campaign/region?'+new URLSearchParams({campaignId:boot.id,buyingReview:1,market:m.id,id:m.orderId,revision});
 const pdfUrl=(view,issueId)=>'/api/orders?'+new URLSearchParams({view,id:m.orderId,issueId});
 const current=()=>m.revision===revision&&m.issueId===issueId&&!orderDirty(m)&&!saveJobs.has(scheduleKey(m));
 dialog('Order review · '+m.title,'<p id="checkingOrder" role="status">Checking the saved order…</p>',true);
 const pending=$('#checkingOrder');
 try{
  const [review,receipt]=await Promise.all([sendRequest(reviewUrl),m.issues.length?sendRequest(pdfUrl('approval','')):null]);
  if(!pending.isConnected||!modal.open)return;
  if(!current())throw Error('The order changed. Reopen the review.');
  const approved=receipt?.approved;
  const same=approved&&approved.issueId===issueId;
  if(mode==='official'&&!review.errors.length){
   modal.close();return editHeader(m,true,review);
  }
  pending.outerHTML=buyerReport(review)+(approved?'<div class="bar"><p><b>'+esc(approved.number)+'</b> · Approved '+esc(new Date(approved.at).toLocaleString())+
   (same?'':' · Earlier revision')+'</p><button class="primary" id="approvedDownload">Download approved PDF</button></div>':'')+
   (issueId&&!same?'<button class="primary" id="openForApproval">Review issued PDF for approval</button>':'')+
   '<p id="reviewMessage" role="status"></p>';
  const status=$('#reviewMessage');
  if(approved)$('#approvedDownload').onclick=async()=>{
   try{downloadOrderFile(await sendRequest(pdfUrl('approved-pdf',approved.issueId)),approved.number)}
   catch(error){status.textContent=error.message}
  };
  if(issueId&&!same)$('#openForApproval').onclick=async e=>{
   const button=e.currentTarget;
   button.disabled=true;
   try{
    const file=await sendRequest(pdfUrl('issued-pdf',issueId));
    if(!(file instanceof Blob)||file.type!=='application/pdf')throw Error('The issued PDF is unavailable.');
    const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
    const sha256=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
    if(!button.isConnected||!modal.open)return;
    const url=URL.createObjectURL(file);
    modal.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
    button.outerHTML='<p>Review the issued file below. Approval preserves this exact copy, even if the preview later changes.</p>'+
      '<iframe title="Issued client order" class="issuedReview" src="'+url+'"></iframe>'+
      '<div class="bar"><a target="_blank" rel="noopener" href="'+url+'">Open issued PDF</a>'+
      '<button class="primary" id="approveExact" '+(review.errors.length?'disabled':'')+'>Approve this PDF</button></div>';
    $('#approveExact').onclick=async event=>{
     const confirm=event.currentTarget;
     if(!current())return void(status.textContent='The order changed. Reopen the review.');
     confirm.disabled=true;
     try{
      const result=await orderCommand(m,'approvePdf',{issueId,sha256});
      if(result.approved?.sha256!==sha256||result.approved.issueId!==issueId)throw Error('Approval could not be confirmed.');
      if(!confirm.isConnected)return;
      confirm.textContent='Download approved PDF';
      confirm.onclick=async()=>{
       try{downloadOrderFile(await sendRequest(pdfUrl('approved-pdf',issueId)),result.approved.number)}
       catch(error){status.textContent=error.message}
      };
      status.textContent=result.approved.number+' approved. No email was sent.';
     }catch(error){status.textContent=error.message}
     finally{confirm.disabled=false}
    };
    $('#approveExact').scrollIntoView({block:'nearest'});
   }catch(error){status.textContent=error.message;button.disabled=false}
  };
 }catch(error){pending.textContent=error.message}
}

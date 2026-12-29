function attachRange(m,o,d){
 const evidence=o.evidence.map(e=>e.program+' · '+e.slot+' · '+num(e.imps)).join(' / ');
 const r={id:m.id+'_range_'+d.id,key:o.key,range:o,sourceKey:o.id,unquoted:true,media:o.media,
  station:o.station,show:o.program,format:o.format,hours:o.days,start:o.start,end:o.end,
  rep:o.rep,firm:o.firm,imps:o.audience,submitted:o.audience,quote:null,cpm:null,
  source:'Negotiated time range',locator:o.evidence.map(e=>[e.source,e.locator].filter(Boolean).join(' · ')).join(' / '),
  readiness:{kind:'eligible',label:'Negotiated range',help:evidence+'. Average '+num(o.average)+
   (o.reported?' · Supplied '+num(o.reported):'')+(o.gaps.length?' · Unlisted time '+o.gaps.join(', '):'')}};
 addOffer(m,r,true,d);
 if(d.approved_rate!=null)considered.add(r.id);
 return r;
}

function openRange(row){
 const m=row.m,base=row.rangeSource;
 const cards=offersFor(m).map(r=>r.rangeSource).filter(c=>c&&scheduleLink.compatibleSources(base,c))
  .sort((a,b)=>a.start-b.start||a.end-b.end);
 const choices=cards.map((c,i)=>'<label title="'+esc([c.sourceName,c.locator].filter(Boolean).join(' · '))+'"><input type="checkbox" name="program" value="'+i+'" '+
  (c===base?'checked disabled':'')+'><span><strong>'+esc(c.program)+'</strong><small>'+esc(c.slot)+
  ' · '+date(c.quoteStart)+' – '+date(c.quoteEnd)+'</small></span><b>'+num(c.quotedImpressionsPerSpot)+'</b></label>').join('');
 dialog('Add negotiated time range','<form id="rangeForm">'+
  '<div class="rangeBody"><div class="rangeTitle"><strong>'+esc([m.title,base.station,base.medium,base.format].filter(Boolean).join(' · '))+
  '</strong><span>Impressions / spot</span></div><div class="rangeChoices">'+choices+'</div>'+
  '<div id="rangePreview" aria-live="polite"></div><div id="rangeDates"></div>'+
  '<div id="rangeGap" hidden><label><input type="checkbox" name="confirmGap"><span></span></label></div>'+
  '<div class="rangeInputs"><label>Negotiated rate ($)<input name="price" inputmode="decimal" placeholder="0.00" required></label>'+
  '<div><label><input name="override" type="checkbox"> Use supplied impressions</label>'+
  '<input name="reported" aria-label="Supplied impressions per spot" inputmode="numeric" placeholder="Use program average" disabled></div></div>'+
  '<label id="rangeNoteLabel" for="rangeNote">Buyer note</label><textarea name="note" id="rangeNote" maxlength="5000" rows="2" placeholder="Record the rep’s terms and the source of the impressions."></textarea>'+
  '<div role="alert" id="rangeError"></div></div>'+
  '<div class="bar"><button type="button" data-act="cancel">Cancel</button><button type="submit" class="btn" value="save">Save negotiation</button>'+
  '<button type="submit" class="primary" value="approve">Approve for schedule</button></div></form>',true);
 const form=$('#rangeForm'),f=form.elements;
 const preview=$('#rangePreview'),gap=$('#rangeGap'),error=$('#rangeError');
 function update(){
  error.textContent='';
  const selected=Array.from(form.querySelectorAll('[name=program]:checked'),el=>cards[Number(el.value)]);
  const supplied=f.override.checked;
  f.reported.disabled=!supplied;
  f.reported.required=supplied;
  gap.hidden=true;
  $('#rangeDates').textContent='';
  f.confirmGap.required=false;
  f.note.required=supplied;
  let info;
  try{info=scheduleLink.summarizeRange(selected,m)}
  catch(e){preview.textContent=cards.length<2?'No other compatible listings for this station, run day and spot length.':e.message;return}
  const raw=f.price.value.trim(),imps=f.reported.value.trim();
  const rate=/^\d+(\.\d{1,2})?$/.test(raw)?Math.round(Number(raw)*100):0;
  const reported=supplied&&/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(imps)?Number(imps.replaceAll(',','')):null;
  const audience=supplied?reported:info.average;
  preview.innerHTML='<strong>'+esc(info.days)+'</strong><span>Program average <b>'+num(info.average)+'</b></span>'+
   '<span>CPM'+(supplied&&audience?' on '+num(audience):'')+' <b>'+(rate&&audience?amounts[1].format(rate*10/audience):'—')+'</b></span>';
  $('#rangeDates').textContent=info.program+' · '+date(info.start)+' – '+date(info.end);
  if(info.gaps.length){
   gap.hidden=false;
   gap.querySelector('span').textContent='The listings omit '+info.gaps.join(', ')+'. I confirm the rep offered the entire window.';
   f.confirmGap.required=f.note.required=true;
  }
  $('#rangeNoteLabel').textContent='Buyer note'+(f.note.required?' (required)':'');
  if(selected.length>17)throw Error('Choose up to 17 programs.');
  if(!rate||rate>100000000000)throw Error('Enter a positive rate with up to two decimals.');
  if(!audience||audience>1000000000)throw Error('Enter positive whole impressions per spot.');
  return {market:m.id,range:{sources:selected.map(c=>c.rangeToken),reported},rate,note:f.note.value.trim(),confirmGap:f.confirmGap.checked};
 }
 form.oninput=e=>{
  if(e.target.name==='program')f.confirmGap.checked=false;
  try{update()}catch(err){if(['price','reported'].includes(e.target.name)&&e.target.value)error.textContent=err.message}
 };
 form.onsubmit=async e=>{
  e.preventDefault();
  try{
   const payload=update();
   if(!payload||!form.reportValidity())return;
   if(f.note.required&&!payload.note)throw Error('Document the rep’s terms and the source of any supplied impressions.');
   const approve=e.submitter?.value==='approve';
   form.inert=true;
   const result=await sendRequest('/campaign/region?'+new URLSearchParams({campaignId:boot.id,negotiation:1}),{...payload,approve});
   const r=attachRange(m,result.offer,result.decision);
   if(approve)setConsidered(r,true);
   if(!form.isConnected||!modal.open)return;
   modal.close();
   focusMarket=m.id;chosen.add(m.id);schedMedia.add(r.media);query='';status='All';collapsed.delete(m.title);
   if(approve){picksHidden=false;findRow=r.id;location.hash=region+'/1/'+m.id}
   else{negotiations();message('Time range saved in Negotiations.')}
  }catch(err){error.textContent=err.message}
  finally{form.inert=false}
 };
 update();
}

// The workbook owns the client document. Only adapt the regional schedule to its PrintOrder input.
const previewPane=`<section class="pane" id="orders" aria-label="Media order preview">
 <div class="orderHead"><strong id="orderTitle">Media Order</strong>/*ZOOM*/</div>
 <div id="orderEditor" hidden></div>
 /*DOCUMENT*/
</section></div><div class="foot"><a id="backSchedule" href="#">Make schedule</a><span id="sum"></span><strong id="orderProgress" role="status"></strong></div>`;
let orderViewer,orderHidden=false;
const orderZoom={mode:'fit'};
function disposeOrder(){
 orderViewer?.controller.abort();
 orderViewer=null;
}
function clientLine(r){
 const f=facts(r),o=r.order||r.terms||{},w=line(r).weeks,d=digital(r);
 const bp=d?o.bp??null:null;
 const keepRotation=!line(r).edited||!!line(r).flight&&o.spotsPerWeek&&o.spotsPerWeek===f.perWeek;
 const weekly=!line(r).edited&&r.order?o.weekly||'':!d&&f.weekCount?
  flightWeeks(r).map(i=>w[i]).join(' '):'';
 return {
  id:r.id,marketId:r.m.id,media:r.media,station:o.station||r.station||'',
  program:o.program||r.show||'',
  source:{facts:o.printFacts},spotsPerDay:keepRotation?o.spotsPerDay:null,
  radioSplit:keepRotation?o.radioSplit:undefined,
  pendingSpots:line(r).edited?0:o.pendingSpots,
  days:f.days||'',format:f.format||'',start:f.start,end:f.end,
  quantity:f.spots,rate:f.rate,audience:r.order?o.audience??null:o.audience??r.imps??null,impressions:f.imps??null,
  spotsPerWeek:line(r).edited||!r.order?(typeof f.perWeek==='number'?f.perWeek:null):o.spotsPerWeek,
  weeks:line(r).edited||!r.order?f.weekCount:o.weeks,
  amount:d&&o.total===f.total?o.amount:bp!=null?f.net:d||fixed(r)?f.total:null,
  feeBasisPoints:bp,feeBasis:o.feeBasis,inclusiveCapCents:d&&o.total===f.total?o.cap:bp!=null?f.total:null,noCharge:false,notes:'',
  workbook:{weekly,terms:o.terms||'',approved:{schedule:o.pattern||''}}
 };
}
function spotStrip(r,readOnly=false){
 if(digital(r))return '';
 const f=facts(r);
 const fields=['perWeek','weekCount','spots','total'];
 return '<table class="orderTable spotStrip"><tbody><tr data-order="'+r.id+'">'+fields.map(k=>
  '<td class="col-'+k+'"><small>'+label(k)+'</small><div data-k="'+k+'">'+
  (readOnly&&k!=='total'?esc(display(k,f[k])):cell(k,r,f))+'</div></td>').join('')+'</tr></tbody></table>';
}

// A shortlist check never qualifies a placement for the order.
const orderEligible=r=>line(r).scheduled||fieldRate(r)!=null;
const orderChoiceSort=(a,b)=>Number(line(a).on)-Number(line(b).on)||(a.pos??1e6)-(b.pos??1e6);
const orderChoices=m=>pool(m).filter(orderEligible).sort(orderChoiceSort);
function pickerActions(r){
 const note=placementNote(r);
 return '<div class="deal dealSummary"><span class="noteText" title="'+esc(note)+'">'+esc(note)+'</span><span class="dealPrice">'+
 (fieldRate(r)!=null?'Approved':'Scheduled')+' <b>'+(fixed(r)?spotRates(r):money(rateOf(r)))+'</b></span>'+orderAction(r)+'</div>';
}
function pickOrderLine(m,media){
 const choices=orderChoices(m).filter(r=>r.media===media);
 dialog(m.title+' · '+channelName[media],'<div class="bar candidateFilters"><input type="search" aria-label="Search placements" placeholder="Station, placement or rep"></div><div id="orderChoices"></div>',true);
 const search=$('#modal input[type=search]'),list=$('#orderChoices');
 bindPickerMetrics(m,media,settings=>{
  const term=search.value.toLowerCase().trim();
  const matches=choices.filter(r=>[name(r),timing(r),r.rep,r.firm].join(' ').toLowerCase().includes(term));
  const visible=matches.filter(r=>withinRanges(r,settings,candidateMetrics));
  list.innerHTML=sortNegotiations(visible,settings,candidateMetrics).map(r=>record(r,'picker')).join('')||'<p class="empty">'+
   (term||matches.length?'No matches.':'No approved or scheduled '+channelName[media]+' placements in '+esc(m.title)+'.')+'</p>';
  list.scrollTop=0;
  return visible.filter(r=>!line(r).on).length+' available to add';
 });
 search.focus();
 modal.addEventListener('close',()=>list.replaceChildren(),{once:true});
}
function mountOrder(m){
 disposeOrder();
 // Each market gets its own shadow root and subscriptions.
 const host=$('#orderDocument');
 if(host.shadowRoot)host.replaceWith(host.cloneNode(false));
 $('#orderScroller').scrollTo(0,0);
 const controller=new AbortController(),signal=controller.signal;
 const locked=orderLocked(m);
 const editor={zoom:orderZoom,proposal:false,draft:!locked},market=m?.title||'';
 const data={order:{...m?.header,...m?.changes,number:m?orderNumber(m):''},campaign:m||{}};
 const issuedAt=locked&&m.issues.find(i=>i.id===m.issueId)?.at;
 if(issuedAt&&!data.order.date)data.order.date=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date(issuedAt));
 /*WORKBOOK_VIEWER*/
 const panel=$('#orderEditor');
 const empty=$('#orderEmpty');
 const groups=['Radio','TV','Digital'];
 const addLink=t=>'<a href="#modal" aria-haspopup="dialog" class="lineAdd" data-insert="'+t+'" aria-label="Add '+channelName[t]+' line">+ Add line</a>';
 function decorate(){
  const sheet=orderRoot.querySelector('.order-sheet');
  if(!sheet||sheet.dataset.editable)return;
  sheet.dataset.editable='true';
  if(locked)return;
  // Decorate the editable preview only. Missing media still need an entry point.
  for(const t of groups){
   let heading=sheet.querySelector('h2[data-media="'+t+'"]');
   if(!heading){
    heading=document.createElement('h2');
    heading.dataset.media=t;
    heading.className='emptySection';
    heading.textContent=t==='Digital'?'Digital buys':'Broadcast '+t;
    const next=t==='Radio'&&sheet.querySelector('h2[data-media="TV"]');
    const before=next||(t!=='Digital'&&sheet.querySelector('section.next'))||sheet.querySelector('footer');
    before.before(heading);
   }
   heading.insertAdjacentHTML('beforeend',addLink(t));
  }
  // Match the workbook's printed order, including separate gross and net digital tables.
  const printed=groups.flatMap(t=>orderLines.filter(l=>l.media===t)
   .sort((a,b)=>Number(a.feeBasisPoints!=null)-Number(b.feeBasisPoints!=null)));
  const rows=[...sheet.querySelectorAll('table.buy tbody tr:not(.subtotal,.broadcastComment)')];
  if(rows.length!==printed.length)throw new Error('Workbook placement count changed');
  rows.forEach((row,i)=>{
   // A grouped TV row keeps the original placement index for edits and removal.
   const l=row.dataset.sourceIndex==null?printed[i]:orderLines.filter(x=>x.media==='TV')[Number(row.dataset.sourceIndex)];
   const r=byId.get(l.id),cells=row.cells;
   row.dataset.lineId=l.id;
   function editable(index,key,title){
    const cell=cells[index],button=document.createElement('button');
    button.type='button';button.className='order-edit';button.dataset.orderEdit=key;
    button.setAttribute('aria-label',title+' for '+name(r));
    if(key==='flightDates')button.append(...cell.childNodes);
    else button.textContent=cell.textContent.trim()||'Set';
    cell.replaceChildren(button);
   }
   if(digital(r)&&r.key)editable(cells.length-2,'rate','Edit flight total');
   else if(!digital(r)&&!fixed(r)){
    editable(4,'perWeek','Edit spots per week');
    editable(6,'flightDates','Edit flight dates');
   }
   const remove=document.createElement('a');
   remove.href='#picks';remove.className='lineRemove';remove.textContent='×';
   remove.title='Remove '+name(r)+' from order';
   remove.setAttribute('aria-label','Remove '+name(r)+' from order');
   cells[cells.length-1].append(remove);
  });
 }
 function refresh(){
  const rs=m?scheduleRows(m):[];
  orderControls(m);
  orderLines=rs.map(clientLine);
  orderActions=locked?new Map():new Map(orderLines.flatMap((l,i)=>fixed(rs[i])?[]:[[l.id,{rate:i,spots:i,target:null}]]));
  drawOrder();
  if(orderLines.length)decorate();
  else{
   orderRoot.replaceChildren();
   empty.innerHTML=locked?'No placements.':m?channels.map(t=>'<span>'+channelName[t]+addLink(t)+'</span>').join(''):'Select a market to preview its order.';
  }
  $('#sum').textContent=m?[market,units(rs),totals(rs)].filter(Boolean).join(' · '):'No markets selected';
  $('#backSchedule').href='#'+region+'/1'+(m?'/'+m.id:'');
  const selected=panel.dataset.item;
  if(selected)highlight(selected);
 }
 function highlight(id){
  orderRoot.querySelector('.editingLine')?.classList.remove('editingLine');
  const row=orderRoot.querySelector('[data-line-id="'+id+'"]');
  row?.classList.add('editingLine');
  return row;
 }
 function closeEditor(){
  panel.hidden=true;panel.replaceChildren();delete panel.dataset.item;
  orderRoot.querySelector('.editingLine')?.classList.remove('editingLine');
 }
 function leftCard(r){return $('#selectedList [data-item="'+r.id+'"]')}
 function finishRate(r,approved=false){
  closeEditor();
  const card=leftCard(r);
  if(card)finishInlineDeal(card,r,approved);
  else if(approved)updateOrder(r,false);
  else orderControls(m);
 }
 function editLine(r,key){
  if(locked)return;
  const rate=key==='rate'||digital(r);
  if(rate&&!r.key)return message('No matching campaign placement. Open Negotiations to review the current quotes.');
  if(fixed(r))return message('Edit individual spots using the program’s rep quote.');
  const card=leftCard(r);
  if(rate&&card?.querySelector('.dealEditor'))card.outerHTML=record(r);
  panel.dataset.item=r.id;
  panel.innerHTML='<div class="editHead"><strong>'+esc(name(r))+'</strong><span class="state"></span>'+
   (rate?'':'<button data-act="editOrderRate">Rate '+money(rateOf(r))+'</button><button data-act="finishLine">Done</button>')+'</div>'+
   (rate?deal(r,true):spotStrip(r));
  panel.hidden=false;
  const target=panel.querySelector(rate?'.dealEditor input':'[data-count="'+key+'"]');
  if(rate&&!drafts[r.id]&&!target.value&&rateOf(r)!=null)target.value=decimal(rateOf(r)/100);
  highlight(r.id);
  target.focus({preventScroll:true});target.select();
 }
 function membership(r,adding){
  closeEditor();
  // A line removed from the full order must be reachable even through a filtered list.
  if(!adding)revealPlacement(r);
  if(!adding&&!matchMedia(r)){
   schedMedia.add(r.media);
   $('#schedMedia').innerHTML=mediaControls();
  }
  const y=$('#selectedList').scrollTop;
  activate(m.id);
  $('#selectedList').scrollTop=y;
  refresh();
  leftCard(r)?.scrollIntoView({block:'nearest'});
  if(adding){
   if(!digital(r)&&!fixed(r))editLine(r,'perWeek');
   highlight(r.id)?.scrollIntoView({block:'nearest'});
  }else message('Removed from the order. You can add this placement back.');
 }
 function handleClick(event){
  if(locked)return;
  const action=event.target.closest('.lineAdd,.lineRemove,[data-order-edit]');
  if(!action)return;
  event.preventDefault();
  if(action.dataset.insert){pickOrderLine(m,action.dataset.insert);return}
  const row=action.closest('[data-line-id]');
  if(!row)return;
  const r=byId.get(row.dataset.lineId);
  if(action.matches('.lineRemove'))scheduleClick(action,'remove',r,m.id);
  else if(action.dataset.orderEdit==='flightDates')editFlight(r);
  else if(action.dataset.orderEdit)editLine(r,action.closest('td').cellIndex===5?'weekCount':action.dataset.orderEdit);
 }
 orderRoot.addEventListener('click',handleClick,{signal});
 empty.addEventListener('click',handleClick,{signal});
 panel.addEventListener('click',event=>{
  if(event.target.closest('[data-act=editOrderRate]'))editLine(byId.get(panel.dataset.item),'rate');
 },{signal});
 panel.addEventListener('keydown',event=>{
  if(event.target.matches('[data-count]')&&['Escape','Enter'].includes(event.key)){
   event.preventDefault();
   if(event.key==='Enter'&&event.target.dataset.count==='weekCount')event.target.blur();
   closeEditor();
  }
 },{signal});
 closeEditor();
 orderViewer={controller,refresh,membership,closeEditor,finishRate,editLine};
 refresh();applyOrderZoom();
}

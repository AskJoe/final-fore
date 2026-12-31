// The order sets the current market. Media filters only change the negotiation list.
const offersFor=m=>[...m.rows,...m.more];
const pool=m=>[...offersFor(m),...m.planningRows,...m.scheduleOnly];
const plan=new Map();
// Consideration only controls which cards appear beside the order.
const considered=new Set();
let scope='Combined',sortKey='',direction=1,focusMarket='';
const channels=['TV','Radio','Digital'];
let schedMedia=new Set(channels);
const line=r=>plan.get(r.id);
const fullRegion=()=>roster().flatMap(pool);
const selectedLines=()=>fullRegion().filter(r=>line(r)?.on);
// A new negotiating draft must not replace the price in use.
const fieldRate=r=>records[r.sharedQuote?.id??r.id]?.approvedRate??null;
const savedPrice=r=>digital(r)?r.order?.total:fixed(r)?null:r.order?.rate;
const rateOf=r=>orderLocked(r.m)&&r.order?savedPrice(r):fieldRate(r)??savedPrice(r)??r.quote;
const priceChanged=r=>!!r.lineId&&!orderLocked(r.m)&&fieldRate(r)!=null&&fieldRate(r)!==savedPrice(r);
// Preserve imported totals when a saved row has no single rate per spot.
const fixed=r=>r.order&&!digital(r)&&r.order.total!=null&&
 (r.order.rate==null||r.order.count==null||r.order.total!==r.order.rate*r.order.count);
function spotRates(r){
 const o=r.order;
 return scheduleLink.programRates(o.pattern,o.count,o.total).map(p=>p.spots+' × '+money(p.rate)).join('<br>')||'—';
}
const quantity=r=>digital(r)?null:line(r).count;
function attachSchedule(m,snapshot){
 Object.assign(m,snapshot);
 m.anchor=weekStart(m.start);
 const h=m.header;
 m.sheet={budget:m.available,header:[h.clientName,h.start,h.end,h.terms].filter(Boolean).join(' · '),
  intro:h.notes,after:[m.shared?'Budget shared with '+m.shared:'',h.billing].filter(Boolean)};
 const offers=new Map(offersFor(m).map(r=>[r.key,r]));
 for(const r of m.planningRows)offers.set(r.planKey,r);
 const assigned=new Set();

 let removed=[];
 try{removed=JSON.parse(sessionStorage.getItem(removedKey(m))||'[]')}catch{}
 const active=m.placements||[],prior=(m.removed||[]).filter(o=>Array.isArray(removed)&&removed.includes(o.id));
 [...active,...prior].forEach((o,i)=>{
  const key=scheduleLink.matchQuote(m.links[o.id],o.media,o.start||h.start,o.end||h.end,m.cards||[]);
  const offer=offers.get(key);
  let r=offer;
  if(!r||assigned.has(key)){
   r=fromLine(m,o,i);r.m=m;
   // Split flights can share a verified quote while retaining separate quantities.
   if(offer&&!digital(offer)&&!offer.unquoted)r.sharedQuote=offer;
   r.noteSource=offer||offers.get(m.links[o.id]?.noteKey);
   m.scheduleOnly.push(r);byId.set(r.id,r);
  }else{
   assigned.add(key);
   r.pos=i;r.order=o;r.lineId=o.id;
  }
  if(i>=active.length){r.restore=o.id;delete r.lineId;r.origin='Removed'}
  const w=weeks.map(()=>0);
  const first=weekStart(o.start||m.start);
  const anchor=first<m.anchor||o.end>=offsetDate(m,weeks.length)?first:m.anchor;
  const offset=(Date.parse(first)-Date.parse(anchor))/604800000;
  if(o?.assignments){
   for(const [day,n] of Object.entries(o.assignments)){
    const i=(Date.parse(day)-Date.parse(anchor))/604800000;
    if(Number.isInteger(i)&&i>=0&&i<w.length)w[i]=n;
   }
  }else if(o?.weekly){
   o.weekly.split(' ').forEach((v,i)=>{if(i+offset<w.length)w[i+offset]=Number(v)});
  }else if(o?.spotsPerWeek&&o?.weeks&&o.spotsPerWeek*o.weeks===o.count){
   w.fill(o.spotsPerWeek,offset,offset+o.weeks);
  }
  plan.set(r.id,{on:!!r.lineId,scheduled:true,weeks:w,count:o.count,edited:false,anchor});
 });
}
const spots=r=>quantity(r)??0;
const cost=r=>digital(r)?rateOf(r):fixed(r)?r.order.total:rateOf(r)==null?null:spots(r)*rateOf(r);
const units=rs=>[rs.some(r=>!digital(r))?num(sum(rs,spots))+' spots':'',rs.some(digital)?rs.filter(digital).length+' digital':''].filter(Boolean).join(' · ');
const scheduleRows=m=>pool(m).filter(r=>line(r).on).sort((a,b)=>(a.pos??1e6)-(b.pos??1e6));
const offsetDate=(m,i)=>new Date(Date.parse(m.anchor)+i*604800000).toISOString().slice(0,10);
const weekDate=(r,i,s=line(r))=>offsetDate(s.anchor?s:r.m,i);
const weeklyCounts=(r,s=line(r))=>Object.fromEntries(s.weeks.flatMap((v,i)=>v?[[weekDate(r,i,s),v]]:[]));
function flightWeeks(r){
 if(!r.m.anchor)return [];
 const {start,end}=scheduleWindow(r);
 return weeks.map((_,i)=>i).filter(i=>weekDate(r,i)<=end&&weekDate(r,i+1)>start);
}
function scheduleWindow(r){
 if(line(r)?.flight)return line(r).flight;
 const saved={start:r.order?.start||r.start||r.m.start,end:r.order?.end||r.end||r.m.end};
 const card=r.quoteCard||r.sharedQuote?.quoteCard;
 if(!card||!r.order||fixed(r)||r.m.locked)return saved;
 const flight={start:r.m.header?.start||r.m.start,end:r.m.header?.end||r.m.end};
 return scheduleLink.editableQuoteWindow(flight,saved,card);
}
function flightTerms(r){
 const card=r.quoteCard||r.sharedQuote?.quoteCard;
 return {days:r.order?.days||r.hours||'',program:r.order?.program||r.show||'',
  period:card?.tieredQuote?card:r.range?.pricePeriod||r.order?.pricePeriod};
}
function setFlight(r,flight,plan){
 const s=line(r);
 s.anchor=weekStart(flight.start);
 s.flight=flight;
 s.weeks=weeks.map((_,i)=>plan.weekly[weekDate(r,i)]||0);
 s.count=plan.total;
 s.edited=true;
 for(const detail of document.querySelectorAll('.weekDetail[data-order="'+r.id+'"]')){
  detail.previousElementSibling.querySelector('[data-act=editWeeks]')?.setAttribute('aria-expanded','false');
  detail.remove();
 }
 queueSchedule(r.m);
 updateOrder(r);
}
function editFlight(r,requested){
 if(!r||digital(r)||fixed(r)||orderLocked(r.m))return;
 const f=facts(r),{days,program,period}=flightTerms(r);
 const previous=weeklyCounts(r),initial=f.weekCount||1;
 const bounds=period?.tieredQuote?' min="'+esc(period.quoteStart)+'" max="'+esc(period.quoteEnd)+'"':'';
 dialog('Edit flight','<form id="flightForm"><div class="flightFields"><strong>'+esc(name(r))+'</strong>'+
  '<label>Start date<input type="date" name="start" required'+bounds+' value="'+esc(f.start)+'"></label>'+
  '<label>End date<input type="date" name="end" required'+bounds+' value="'+esc(f.end)+'"></label>'+
  '<label>Scheduled weeks<input type="number" name="weeks" min="1" max="53" required value="'+initial+'"></label>'+
  '<output aria-live="polite"></output></div><div class="bar"><button type="button" data-act="cancel">Cancel</button>'+
  '<button class="primary" type="submit">Apply flight</button></div></form>');
 const form=$('#flightForm'),{start,end,weeks:count}=form.elements;
 const output=form.querySelector('output'),apply=form.querySelector('[type=submit]');
 let customEnd=false;
 function preview(changed){
  if(changed===end)customEnd=true;
  if(!customEnd&&(changed===count||changed===start)){
   const suggested=scheduleLink.endForWeeks(start.value,+count.value,days,program,period);
   if(suggested)end.value=suggested;
  }
  const flight={start:start.value,end:end.value};
  if(changed===end)count.value=scheduleLink.flightSlots(flight,days,program).length||'';
  const plan=scheduleLink.planFlight(flight,+count.value,days,program,previous,f.spots||0,period);
  apply.disabled=!!plan.error;
  output.textContent=plan.error||num(plan.total)+' spots · '+money(plan.total*f.rate)+' total';
  return {plan,flight};
 }
 form.oninput=e=>preview(e.target);
 form.onsubmit=e=>{
  e.preventDefault();
  const {flight,plan}=preview();
  if(plan.error||orderLocked(r.m))return;
  modal.close();
  if(flight.start!==f.start||flight.end!==f.end||+count.value!==f.weekCount)setFlight(r,flight,plan);
 };
 if(requested){count.value=requested;preview(count)}else preview();
}
function scheduleMetrics(s){
 const active=s.weeks.filter(n=>n>0);
 const assigned=sum(active,n=>n);
 if(!active.length||assigned!==s.count)return {weekCount:s.count===0?0:null,perWeek:null};
 return {weekCount:active.length,perWeek:active.every(n=>n===active[0])?active[0]:'Var.'};
}
function facts(r){
 const o=r.order||r.terms||{},s=line(r),d=digital(r),total=cost(r),rate=rateOf(r),net=d&&o.bp!=null;
 const unchanged=total===o.total&&!s.edited;
 const split=net&&total!=null&&!unchanged?scheduleLink.splitInclusiveBudget(total,o.bp,o.feeBasis):null;
 const base=unchanged&&net?o.net:split?.base??total;
 const audience=r.submitted??r.imps;
 let imps;
 if(d)imps=r.order?.imps??r.imps;
 else if(fixed(r)||r.order&&(!s.edited||o.count===spots(r)))imps=o.imps??null;
 else if(r.order)imps=scheduleLink.scaleImpressions(o.impressionBasis,spots(r));
 else imps=audience!=null?Math.round(audience*spots(r)):null;
 const planned=unchanged&&o.originalCpm!=null?o.originalCpm:imps>0&&base!=null?Math.round(base*1000/imps):null;
 const {start,end}=s.edited?scheduleWindow(r):{start:o.start||r.start||r.m.start,end:o.end||r.end||r.m.end};
 return {placement:o.title||name(r),media:r.media,vendor:o.vendor||r.firm||r.station,rate:d?null:rate,spots:quantity(r),total,imps,
  gross:unchanged?o.gross:net?null:base,net:unchanged?o.net:net?base:base!=null?Math.round(base*.85):null,fee:unchanged?o.fee:split?.fee??null,planned,
  start,end,flightDates:start+' / '+end,days:o.days||r.hours,format:d?o.pattern||r.format:null,
  ...(d?{}:scheduleMetrics(s)),
  terms:o.terms,vs:o.comparison,target:o.target||money(r.target),orderNote:placementNote(r)||o.notes,weekly:d?o.pattern||r.format:fixed(r)?o.pattern||o.weekly:s.edited?flightWeeks(r).map(i=>s.weeks[i]).join(' · '):o.weekly||o.pattern,
  hours:r.hours,used:o.program||timing(r),quoted:r.hours,
  paid:r.paid,prior:r.prior,paidCPM:r.paidCPM,quote:r.quote,submitted:r.submitted,cpm:r.cpm,
  change:delta(r.quote,r.paid),cpmChange:delta(r.cpm,r.paidCPM),negotiated:records[r.id]?.rate??r.sheetRate,
  note:placementNote(r),rank:r.rank,rep:r.rep,firm:r.firm,email:r.email,radio:r.dates,status:r.status,
  audience:r.imps,source:r.source,file:r.locator,
  key:r.key||o.id,draft:r.draftRate,original:fixed(r)?null:o.rate,proposal:r.sheetRate,originalCount:o.count,originalTotal:o.total,
  decision:r.planning?'Planning draft':records[r.id]?.approved?'Approved':records[r.id]?.rate!=null?'In negotiation':r.sheetRate?'Sheet rate':r.order?'Order plan':'Rep quote',
  ...Object.fromEntries(s.weeks.map((v,i)=>['w'+i,d?null:v]))};
}
const titles={placement:'Placement',vendor:'Vendor',media:'Media',rate:'Rate / spot',spots:'Spots',total:'Amount',imps:'Est. impressions',planned:''+boot.year+' CPM',gross:'Gross',net:'Net value',fee:'Fee',weekly:'Schedule / format',perWeek:'Spots / wk',weekCount:'Sched. wks',flightDates:'START / END',format:'Digital format',start:'Flight start',end:'Flight end',days:'Run days',terms:'Pricing / terms',vs:'vs. '+(boot.year-1)+' CPM',target:'Need rate / spot',orderNote:'Notes',hours:'Hours',quoted:'Quoted hours',used:'Agreed / used hours',paid:''+(boot.year-1)+' paid',prior:''+(boot.year-1)+' imps / spot',paidCPM:''+(boot.year-1)+' CPM',quote:''+boot.year+' quote',submitted:'Submitted imps / spot',cpm:'Quote CPM',change:'Δ / spot',cpmChange:'Δ CPM',negotiated:'Negotiated',note:'Negotiation note',rank:'Rank',rep:'Rep',firm:'Rep firm',email:'Rep email',radio:'Radio dates',status:'Quote status',audience:'Ranking imps / spot',source:'Rate source',file:'File ID / row',key:'Placement ID',draft:'Frankie draft rate',original:'Original rate',proposal:'Sheet rate',originalCount:'Original spots',originalTotal:'Original total',decision:'Rate status'};
const weeks=Array.from({length:53},(_,i)=>'w'+i);
const dollars=new Set('rate total planned gross net fee paid paidCPM quote cpm change cpmChange negotiated draft original proposal originalTotal'.split(' '));
const label=k=>titles[k]||'W'+(+k.slice(1)+1);
const headerLabel=k=>({days:'Run<br>days',perWeek:'Spots<br>/ wk',weekCount:'Sched.<br>wks',planned:''+boot.year+'<br>CPM',rate:'Rate<br>/ spot'})[k]||label(k);
const shortDate=d=>d?d.slice(5,7)+'/'+d.slice(8,10)+'/'+d.slice(2,4):'—';
function display(k,v){
 if(v==null||v==='')return '—';
 if(dollars.has(k))return (v>0&&['change','cpmChange'].includes(k)?'+':'')+money(v);
 if(k==='start'||k==='end')return date(v);
 return typeof v==='number'?num(v):String(v);
}
function sorted(rs){
 if(!sortKey)return rs;
 const key=sortKey;
 return rs.map(r=>[r,facts(r)[key]]).sort(([,a],[,b])=>a==null||b==null?Number(a==null)-Number(b==null):direction*(typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true}))).map(x=>x[0]);
}
document.addEventListener('focusin',e=>{
 const el=e.target;
 if(!el.matches('[data-count]'))return;
 const r=byId.get(el.closest('[data-order]').dataset.order);
 el._initial={...line(r),weeks:line(r).weeks.slice()};
 el.select();
});
document.addEventListener('focusout',e=>{
 const el=e.target;
 if(!el.matches('[data-count]'))return;
 const r=byId.get(el.closest('[data-order]').dataset.order);
 syncCount(el,facts(r));
});
function syncCount(el,f){
 const k=el.dataset.count,v=f[k];
 el.placeholder=v==='Var.'?'Var.':'—';
 el.value=typeof v==='number'?v:'';
}
function distribute(s,indices,total){
 s.weeks.fill(0);
 if(indices.length)indices.forEach((i,j)=>{
  s.weeks[i]=Math.round((j+1)*total/indices.length)-Math.round(j*total/indices.length);
 });
 s.count=total;
}
function changeSpots(el,tr,r){
 if(orderLocked(r.m)||fixed(r))return;
 const s=line(r),k=el.dataset.count,initial=el._initial||s;
 if(el.value==='')return;
 if(k==='weekCount'&&!el.validity.valid){syncCount(el,facts(r));return message('Enter a whole number from 0 to 53 weeks.')}
 const v=Math.max(0,Math.min(+el.max,Math.floor(+el.value)));
 if(+el.value!==v)el.value=v;
 if(k==='weekCount'&&v>0){
  const f=facts(r),{days,program,period}=flightTerms(r);
  if(v===f.weekCount)return;
  const current={start:f.start,end:f.end};
  const slots=scheduleLink.flightSlots(current,days,program);
  if(v>slots.length){
   syncCount(el,f);
   return editFlight(r,v);
  }
  const next=scheduleLink.planFlight(current,v,days,program,weeklyCounts(r,initial),initial.count||0,period);
  if(next.error){syncCount(el,f);return message(next.error)}
  return setFlight(r,current,next);
 }
 const allowed=flightWeeks(r);
 if(!allowed.length){syncCount(el,facts(r));return message('Check the placement flight dates first.')}
 const active=allowed.filter(i=>initial.weeks[i]>0),old=scheduleMetrics(initial);
 const available=[...active,...allowed.filter(i=>!initial.weeks[i])];
 if(k==='spots'){
  if(v===initial.count){s.count=v;s.weeks=initial.weeks.slice()}
  else if(!active.length)distribute(s,allowed.slice(0,Math.min(v,allowed.length)),v);
  else distribute(s,active.slice(0,v),v);
 }else if(k==='weekCount'){
  const indices=available.slice(0,v).sort((a,b)=>a-b);
  if(v===active.length&&old.weekCount===v){s.weeks=initial.weeks.slice();s.count=initial.count}
  else distribute(s,indices,!v?0:typeof old.perWeek==='number'?v*old.perWeek:Math.max(v,initial.count||0));
 }else if(k==='perWeek'){
  const indices=active.length?active:allowed.slice(0,Math.min(allowed.length,Math.ceil((initial.count||1)/(v||1))));
  distribute(s,indices,indices.length*v);
 }else{
  s.weeks[Number(k.slice(1))]=v;s.count=sum(s.weeks,x=>x);
 }
 s.edited=true;queueSchedule(r.m);updateLine(tr,r);
}
function toggleWeeks(btn,r){
 const row=btn.closest('tr'),open=row.nextElementSibling?.classList.contains('weekDetail');
 btn.setAttribute('aria-expanded',String(!open));
 if(open){row.nextElementSibling.remove();return}
 const f=facts(r);
 const inputs=flightWeeks(r).map(i=>'<label>'+date(weekDate(r,i))+cell('w'+i,r,f)+'</label>').join('');
 row.insertAdjacentHTML('afterend','<tr class="weekDetail" data-order="'+r.id+'"><td colspan="'+orderKeys.length+'"><div class="weekEditor"><div><strong>Spots by week</strong><button data-act="closeWeeks">Done</button></div><div class="weekInputs">'+inputs+'</div></div></td></tr>');
}
function dialog(title,html,wide=false){
 modal.className=wide?'wide':'';
 modal.innerHTML='<div class="bar"><h2>'+esc(title)+'</h2><button data-act="cancel" aria-label="Close">'+cross+'</button></div>'+html;
 modal.showModal();
}
function details(r){
 const f=facts(r),o=r.order||{};
 const entry=(k,v)=>v==null||v===''?'':'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>';
 const fields=keys=>keys.split(' ').map(k=>f[k]!=null?entry(titles[k],display(k,f[k])):'').join('');
 const alternatives=r.alternatives?'<details><summary>Other listings for this program ('+r.alternatives.length+')</summary>'+
  '<p>These listings are kept for reference. The main listing matches the Negotiations sheet.</p>'+
  r.alternatives.map(q=>'<dl>'+entry('Program',q.program)+entry('Source',q.source)+entry('Source row',q.locator)+
   entry('Placement ID',q.placementId)+entry('Dates',q.start&&q.end?q.start+' – '+q.end:'')+
   entry('Audience',q.audience==null?'—':num(q.audience))+entry('Quote',q.quote==null?'—':money(q.quote))+
   entry('Note',q.note)+entry('Negotiated',q.rate==null?'':money(q.rate))+
   entry('Approved',q.approved==null?'':money(q.approved))+'</dl>').join('')+'</details>':'';
 const research=r.research?'<details><summary>Audience report ('+r.research.length+' rows)</summary>'+
  '<p>Scheduling uses the dated station offer. These rows are for reference.</p>'+
  r.research.map(q=>'<dl>'+entry('Report',q.source)+entry('Source row',q.locator)+
   entry('Audience',num(q.audience))+entry('Note',q.note)+
   entry('Negotiated',q.rate==null?'':money(q.rate))+entry('Approved',q.approved==null?'':money(q.approved))+'</dl>').join('')+'</details>':'';

 if(!phase)return dialog(r.m.title+' · '+name(r),'<div class="info"><p>'+esc(timing(r))+'</p>'+comparison(r)+'<dl>'+
  entry('For consideration',considered.has(r.id)?'Yes':'No')+fields('negotiated note')+
  entry('Approved price',fieldRate(r)==null?'—':money(fieldRate(r)))+fields('quote submitted cpm rep firm')+
  (digital(r)?'':entry('Rep email',r.email||'—')+
   (r.media==='Radio'?entry('Radio quote status',r.radioQuoteStatus||'—'):'')+
   entry('Final Fore placement ID',r.placementId||'—'))+
   entry('Quote details',r.readiness?.help)+fields('source file')+'</dl>'+research+alternatives+'</div>');
 dialog(r.m.title+' · '+name(r),'<div class="info"><p>'+esc(timing(r))+'</p>'+comparison(r)+'<dl>'+
 fields('decision negotiated note')+entry('For consideration',considered.has(r.id)?'Yes':'No')+entry('On order',line(r).on?'Yes':'No')+entry('Approved price',fieldRate(r)==null?'—':money(fieldRate(r)))+fields('spots rate total imps planned weekly days start end vendor terms target vs')+entry('Order notes',o.notes)+
 entry('Original order placement',o.program)+fields('original originalCount originalTotal quoted used rank audience rep firm email radio status')+entry('Quote details',r.readiness?.help)+fields('source file key')+alternatives+
 '</dl>'+research+'</div>'+(r.planning?'':'<div class="bar">'+(phase===1?'<button data-act="goNeg" data-id="'+r.id+'">Open in Negotiations</button>':'<button data-act="goPlan" data-id="'+r.id+'">'+(line(r).on?'Show on schedule':considered.has(r.id)?'Show in Make schedule':'Consider in Make schedule')+'</button>')+'</div>'),true);
}
const channelName={TV:'Broadcast TV',Radio:'Broadcast radio',Digital:'Digital'};
const visibleMarkets=()=>roster().filter(m=>chosen.has(m.id));
const matchMedia=r=>schedMedia.has(r.media);
function mediaControls(){
 const caption=schedMedia.size===channels.length?'All media':channels.filter(t=>schedMedia.has(t)).join(' + ')||'No media';
 const role=phase===2?'Scheduled spots':'Negotiations';
 return '<summary class="btn" title="Filter '+role+' by media">'+caption+down+'</summary>'+
 '<div class="mediaMenu" role="group" aria-label="Filter '+role+' by media">'+
 '<div><b>'+role+'</b></div><div><button data-act="mediaAll">Select all</button><button data-act="mediaNone">Clear all</button></div>'+
 channels.map(t=>'<label><input type="checkbox" value="'+t+'" '+(schedMedia.has(t)?'checked':'')+'>'+t+'</label>').join('')+
 '<div><button data-act="mediaCancel">Cancel</button><button class="primary" data-act="mediaApply">Apply</button></div></div>';
}
function closeMedia(){
 const menu=$('#schedMedia');
 if(!menu?.open)return;
 menu.open=false;
 menu.innerHTML=mediaControls();
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#schedMedia'))closeMedia();
});
document.addEventListener('keydown',e=>{
 if(!e.defaultPrevented&&e.key==='Enter'&&e.target.matches('[data-count="weekCount"]')){
  e.preventDefault();e.target.blur();
 }
 if(e.key==='Escape'&&$('#schedMedia')?.open){closeMedia();$('#schedMedia summary').focus()}
});
function orderAction(r){
 if(orderLocked(r.m)||r.notesOnly||!(phase===2?orderEligible(r):forSchedule(r)))return '';
 if(r.unquoted&&fieldRate(r)==null&&!r.order)return '<small>Approve a rate first</small>';
 if(r.unavailable)return '<small>Check quote</small>';
 return line(r).on?'<button class="onOrder" disabled>✓ Added to order</button>':'<button class="toOrder" data-act="choose">Add to order</button>';
}
// New placements require explicit selection. Notes and prices follow the placement.
const forSchedule=r=>considered.has(r.id)||line(r).scheduled;
const checkedRows=m=>pool(m).filter(r=>forSchedule(r)&&matchMedia(r)).sort((a,b)=>(a.pos??1e6)-(b.pos??1e6));
const totals=rs=>money(sum(rs,cost))+(rs.some(r=>cost(r)==null)?' + TBD':'');
let findRow='',leftRatio=null,resizeWatch,picksHidden=false;
function schedule(jump){
 const preview=phase===2;
 const root=$('main');root.className=preview?'planner makeOrder':'planner';
 const feeControl=preview&&boot.budgetFeeReview?'<button class="btn" type="button" id="reviewCampaignFees">Review campaign fees</button><button class="btn" type="button" id="workbookDrafts">Review workbook drafts</button>':'';
 root.innerHTML='<div class="scheduleTools"><button class="btn" data-act="markets" id="markets">'+filter+' Markets '+chosen.size+'/'+roster().length+'</button><select id="jump" aria-label="Jump to market">'+visibleMarkets().map(m=>'<option value="'+m.id+'">'+esc(m.title)+'</option>').join('')+'</select><details class="mediaChoices" id="schedMedia">'+mediaControls()+'</details>'+feeControl+'</div>'+
 (preview?'<div id="orderControls" hidden></div>':'')+
 '<div class="workbench"><section class="pane" id="picks" aria-label="'+(preview?'Scheduled spots':'Placements for consideration')+'"></section><div role="separator" id="scheduleDivider" aria-controls="picks" aria-orientation="vertical" tabindex="0"><i aria-hidden="true"></i></div>'+
 (preview?previewPane:'<section class="pane" id="orders" aria-label="Market orders"><div class="orderHead"><strong id="orderTitle"></strong></div><div id="orderScroll" tabindex="0"></div></section></div>'+
 '<div class="foot"><a href="#'+region+'/0">Negotiations</a><span id="sum"></span><a href="#'+region+'/2">Make order '+next+'</a></div>');
 $('#jump').onchange=e=>selectMarket(e.target.value);
 if(feeControl)$('#reviewCampaignFees').onclick=event=>reviewCampaignFees(event.currentTarget);
 if(feeControl)$('#workbookDrafts').onclick=reviewWorkbookDrafts;
 $('#schedMedia').ontoggle=e=>{
  const menu=e.currentTarget;
  if(menu.open)for(const input of menu.querySelectorAll('input'))input.checked=schedMedia.has(input.value);
 };

 if(preview){
  resizeSchedule();
  jumpTo(jump||focusMarket);
  return;
 }
 const area=$('#orderScroll');
 area.innerHTML=visibleMarkets().map(m=>'<section id="section-'+m.id+'" data-market="'+m.id+'" class="orderSection">'+orderSheet(m)+'</section>').join('')||'<p class="empty">Choose markets to see their orders.</p>';
 resizeSchedule();
 area.onscroll=()=>{
  if(!area.isConnected||phase!==1)return;
  const edge=area.getBoundingClientRect().top+10;
  const current=Array.from(area.children).findLast(el=>el.getBoundingClientRect().top<=edge);
  if(current?.dataset.market&&current.dataset.market!==focusMarket)selectMarket(current.dataset.market,true);
 };
 const landing=jump||focusMarket;
 jumpTo(landing);summary();

}
let orderRatio=null;
function resizeSchedule(){
 const preview=phase===2,subject=preview?'scheduled spots':'negotiations';
 let hidden=preview?orderHidden:picksHidden;
 const box=$('.workbench'),d=$('#scheduleDivider');
 function displayPicks(){
  box.classList.toggle('orderOnly',hidden);
  $('#picks').hidden=$('#schedMedia').hidden=hidden;
  d.title=hidden?'Show '+subject:'Click to hide '+subject+' · Drag to resize';
  d.setAttribute('aria-label',hidden?'Show '+subject:'Resize '+subject+' and order. Press Enter to hide '+subject+'.');
  size();
 }
 function togglePane(){
  const area=$('#orderScroll'),section=document.getElementById('section-'+focusMarket);
  const anchor=section&&(area.scrollTop<=section.offsetTop+1?section:[...section.querySelectorAll('tr[data-order]')].find(row=>row.getBoundingClientRect().bottom>area.getBoundingClientRect().top+31)||section);
  const offset=()=>anchor.getBoundingClientRect().top-area.getBoundingClientRect().top;
  const before=anchor&&offset();
  hidden=!hidden;
  if(preview)orderHidden=hidden;else picksHidden=hidden;
  displayPicks();
  if(anchor)area.scrollTop+=offset()-before;
  d.focus({preventScroll:true});
 }
 function size(px){
  const w=box.clientWidth-14;
  if(w<1)return;
  const min=Math.min(260,w*.42),max=w-Math.min(180,w*.32);
  const value=Math.round(Math.max(min,Math.min(max,px??(preview?(orderRatio==null?Math.min(455,w*.35):w*orderRatio):leftRatio==null?Math.min(625,w*(w<850?.50:.45)):w*leftRatio))));
  box.style.setProperty('--cards',value+'px');
  const percent=hidden?0:Math.round(value*100/w);
  d.setAttribute('aria-valuenow',percent);d.setAttribute('aria-valuemin',0);d.setAttribute('aria-valuemax',Math.round(max*100/w));
  d.setAttribute('aria-valuetext',subject+(hidden?' collapsed':' width '+percent+'%'));
  if(px!=null){if(preview)orderRatio=value/w;else leftRatio=value/w}
 }
 let startX,dragged=false;
 d.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  startX=e.clientX;dragged=false;d.setPointerCapture(e.pointerId);
 };
 d.onpointermove=e=>{
  if(hidden||!d.hasPointerCapture(e.pointerId)||(!dragged&&Math.abs(e.clientX-startX)<5))return;
  dragged=true;box.classList.add('dragging');size(e.clientX-box.getBoundingClientRect().left-7);
 };
 d.onlostpointercapture=()=>box.classList.remove('dragging');
 d.onclick=e=>{if(!dragged||e.detail===0)togglePane()};
 d.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '||(hidden&&e.key==='ArrowRight')){e.preventDefault();if(!e.repeat)togglePane();return}
  if(hidden)return;
  if(e.key==='Home'){e.preventDefault();if(preview)orderRatio=null;else leftRatio=null;size()}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();size($('#picks').offsetWidth+(e.key==='ArrowLeft'?-24:24))}
 };
 resizeWatch?.disconnect();resizeWatch=new ResizeObserver(()=>size());resizeWatch.observe(box);displayPicks();
}
// Fill only placeholders. Anchor the viewport when a preceding market grows.
function refreshSheets(batch){
 const area=$('#orderScroll');
 if(!area)return;
 const anchor=document.getElementById('section-'+focusMarket);
 const updates=batch.map(m=>[m,document.getElementById('section-'+m.id)])
  .filter(([,section])=>section?.querySelector('[data-loading]'));
 // Only measure the layout if earlier rows can move the current market.
 const above=anchor&&updates.some(([,section])=>section.compareDocumentPosition(anchor)&Node.DOCUMENT_POSITION_FOLLOWING);
 const offset=above?area.scrollTop-anchor.offsetTop:0;
 for(const [m,section] of updates)section.innerHTML=orderSheet(m);
 if(above)area.scrollTop=anchor.offsetTop+offset;
 summary();
}
let jumpRequest=0;
async function selectMarket(id,scrolling=false){
 const m=visibleMarkets().find(m=>m.id===id);
 if(!m)return;
 const request=++jumpRequest,token=renderId;
 if(!m.ready){
  if(scrolling){
   focusMarket=id;$('#jump').value=id;
   $('#orderTitle').textContent=m.title+' media order';
   $('#picks').innerHTML='<p class="empty" role="status">Loading schedule…</p>';
  }else{
   $('#jump').value=focusMarket;
   message('Loading '+m.title+'…');
  }
  try{await ensureMarkets([m],true)}
  catch(error){
   if(request===jumpRequest&&token===renderId)message(error.message);
   return;
  }
  if(token!==renderId)return;
  refreshSheets([m]);
  if(request!==jumpRequest)return;
  $('#toast').hidden=true;
 }
 if(scrolling)activate(m.id);else jumpTo(m.id);
}
function jumpTo(id){
 const m=visibleMarkets().find(x=>x.id===id)||visibleMarkets()[0];
 if(phase===2){
  if(m)activate(m.id);
  else $('#picks').innerHTML='<p class="empty">Choose markets.</p>';
  mountOrder(m);
  return;
 }
 if(!m){$('#picks').innerHTML='<p class="empty">Choose markets.</p>';return}
 const area=$('#orderScroll');
 activate(m.id);
 const section=document.getElementById('section-'+m.id);
 area.scrollTop=section.offsetTop;
}
function activate(id){
 closeMetricFilters();
 focusMarket=id;$('#jump').value=id;
 const m=roster().find(x=>x.id===id),checked=checkedRows(m);
 const preview=phase===2;
 const candidates=preview?pool(m).filter(r=>matchMedia(r)&&(orderLocked(m)?line(r).on:orderEligible(r))).sort(orderChoiceSort):checked;
 const rs=candidates.filter(r=>matchesSearch(r)&&matchesStatus(r));
 const labels=[status==='All'?'':status,query.trim()].filter(Boolean).join(' · ');
 const applied=labels?'<div class="carriedFilters"><span class="ellipsis" title="'+esc(labels)+'">'+esc(labels)+'</span><button data-act="clearSearchStatus">Clear</button></div>':'';
 $('#orderTitle').textContent=m.title+' media order';
 const heading=preview?'<strong>Order placements</strong><span>'+units(rs.filter(r=>line(r).on))+'</span>':'<strong>'+esc(m.title)+' · For consideration</strong>';
 $('#picks').innerHTML='<div class="orderHead">'+heading+'</div>'+applied+'<div class="scroll" id="selectedList">'+
 channels.map(t=>placementSection(id,t,rs)).join('')+
 (!schedMedia.size?'<p class="empty">No media selected. <button data-act="showAllMedia">Show all media</button></p>':labels&&!rs.length?'<p class="empty">No matching placements.</p>':preview&&!rs.length?'<p class="empty">No approved or scheduled placements for these media.</p>':!rs.length?'<p class="empty">No placements selected for consideration. <button data-act="more" data-market="'+m.id+'">View Negotiations</button></p>':'')+'</div>';
 bindMetricTools();
}
function summary(){
 const pending=visibleMarkets().filter(m=>!m.ready);
 if(pending.length){
  $('#sum').textContent=pending.some(m=>m.notice&&!m.reading)?'Regional total unavailable. Reload to retry.':'Loading regional totals…';
  return;
 }
 const rs=visibleMarkets().flatMap(scheduleRows);
 $('#sum').textContent=visibleMarkets().length+' markets · '+units(rs)+' · '+totals(rs);
}
function stats(m){
 const rs=scheduleRows(m),total=sum(rs,cost),avail=m.sheet.budget;
 const pending=rs.some(r=>cost(r)==null);
 const datum=(label,v,cls='')=>'<div><small>'+label+'</small><b class="'+cls+'">'+v+'</b></div>';
 const tv=rs.filter(r=>r.media==='TV'),radio=rs.filter(r=>r.media==='Radio');
 const broadcast=[...tv,...radio],broadcastTotal=sum(broadcast,cost);
 const mixRow=(label,lines,child=false)=>{
  const base=child?broadcastTotal:total;
  const share=base>0&&!pending?100*sum(lines,cost)/base:null;
  const percent=share==null?'—':share.toFixed(2)+'%';
  return '<tr class="'+(child?'mixChild':'mixMain')+'"><th scope="row">'+label+'</th><td>'+totals(lines)+'</td>'+
   '<td class="mixPercent"><div><span aria-hidden="true"><i style="width:'+(share??0)+'%"></i></span>'+
   '<b>'+percent+'</b> <small>of '+(child?'broadcast':'total')+'</small></div></td></tr>';
 };
 const mix=mixRow('Broadcast',broadcast)+mixRow('TV',tv,true)+mixRow('Radio',radio,true)+mixRow('Digital',rs.filter(digital));
 return '<div class="sheetStats">'+datum('Total incl. fees',totals(rs))+datum('After reserve',money(avail))+datum('Remaining',pending?'TBD':avail==null?'—':money(avail-total),avail!=null&&total>avail?'up':'')+'</div>'+
 '<table class="breakdown" aria-label="'+esc(m.title)+' media split including fees"><thead><tr><th scope="col">Media</th><th scope="col">Spend</th><th scope="col">Split</th></tr></thead><tbody>'+mix+'</tbody></table>';
}
function sums(rs){
 const fs=rs.map(facts),views=sum(fs,f=>f.imps),base=sum(fs,f=>f.gross??f.net);
 return {gross:sum(fs,f=>f.gross),net:sum(fs,f=>f.net),fee:sum(fs,f=>f.fee),total:sum(rs,cost),spots:sum(rs,spots),imps:views,planned:views?Math.round(base*1000/views):null};
}
// The order uses one responsive grid per placement.
const scheduleKeys=['placement','days','perWeek','weekCount','flightDates','spots','planned','rate'];
const moneyKeys=['vendor','gross','net','fee','imps'];
const orderKeys=[...scheduleKeys,...moneyKeys,'total','orderNote'];
const shortLabels={placement:'Placement',days:'Run days',perWeek:'Spots / wk',weekCount:'Sched. wks',flightDates:'Start / end',planned:'CPM',rate:'Rate / spot',imps:'Est. imps',net:'Net',orderNote:'Notes'};
function orderSort(k,small=false){
 const arrow=sortKey===k?(direction===1?'↑':'↓'):'↕';
 return '<button class="fieldSort" data-act="sort" data-key="'+k+'" title="Sort '+esc(label(k))+' within each market and medium"><span>'+(small?shortLabels[k]||label(k):headerLabel(k))+'</span><i>'+arrow+'</i></button>';
}
function fitHeader(){
 return orderKeys.map(k=>'<th class="col-'+k+'" aria-sort="'+(sortKey===k?(direction===1?'ascending':'descending'):'none')+'">'+orderSort(k)+'</th>').join('');
}
function orderCells(r){
 const f=facts(r);
 const field=k=>'<div class="orderValue" data-k="'+k+'">'+cell(k,r,f)+'</div>';
 const main=k=>'<td class="col-'+k+'">'+(k==='placement'||k==='total'?'':orderSort(k,true))+field(k)+'</td>';
 const extra=k=>'<div class="col-'+k+'">'+orderSort(k,true)+field(k)+'</div>';
 return scheduleKeys.map(main).join('')+main('total')+
  '<td class="orderMoney">'+moneyKeys.map(extra).join('')+'</td>'+
  '<td class="col-orderNote">'+field('orderNote')+'</td>';
}
function totalRow(rs,title,kind){
 const f=sums(rs);
 const keys=['spots','imps','gross','net','fee','planned'].filter(k=>f[k]&&!(kind==='Digital'&&k==='spots'));
 return '<tr class="sheetTotal" data-section="'+kind+'"><td class="totalName">'+title+'</td>'+
 keys.map(k=>'<td><span>'+(shortLabels[k]||label(k))+'</span> '+display(k,f[k])+'</td>').join('')+
 '<td class="col-total">'+totals(rs)+'</td></tr>';
}
function orderSheet(m){
 if(!m.ready)return '<div class="sheetIntro" data-loading role="status"><h2>'+esc(m.title)+' media order</h2><small>'+esc(m.notice||'Loading schedule…')+'</small></div>';
 const rs=scheduleRows(m),head=fitHeader();
 const groups=channels.map(t=>{
  const lines=sorted(rs.filter(r=>r.media===t));
  return '<tbody><tr class="band"><td colspan="'+orderKeys.length+'"><div><b>'+channelName[t]+'</b>'+(orderLocked(m)?'<a href="#'+region+'/2/'+m.id+'">'+(m.sent?'Sent':'Issued')+' · View order</a>':'<button data-act="add" data-market="'+m.id+'" data-media="'+t+'">+ Add line</button>')+'</div></td></tr>'+
   lines.map(r=>'<tr class="orderLine '+(digital(r)?'digitalLine':'')+'" data-order="'+r.id+'">'+orderCells(r)+'</tr>').join('')+totalRow(lines,t+' total',t)+'</tbody>';
 }).join('');
 return '<div class="sheetIntro"><h2>'+esc(m.title)+' media order</h2><small>'+esc(m.sheet.header)+'</small><div class="stats">'+stats(m)+'</div>'+
 '<details><summary>Order notes &amp; booking details</summary><p>'+esc([m.sheet.intro,...m.sheet.after].join('\n\n'))+'</p></details></div>'+
 '<div class="sheetLabel">Proposed order</div>'+
 '<table class="orderTable fitOrder"><thead><tr>'+head+'</tr></thead>'+groups+'<tfoot>'+totalRow(rs,'Order incl. fees','all')+'</tfoot></table>';
}
function cell(k,r,f){
 const v=f[k],value=esc(display(k,v)),weekly=weeks.includes(k);
 if(k==='orderNote'){
  const editable=!!noteSource(r).key;
  if(!editable&&!v)return '—';
  const action=editable?(placementNote(r)?'Edit':'Add note'):'More';
  return '<button class="orderNotePreview" data-act="readNote" aria-label="'+action+' for '+esc(f.placement)+'" title="'+esc(v||action)+'"><span>'+(v?value:'')+'</span><b>'+action+'</b></button>';
 }
 if(k==='placement'){
  const format=digital(r)&&f.format?'<small class="placementFormat" title="'+esc(f.format)+'">'+esc(f.format)+'</small>':'';
  return '<button class="orderName" data-act="detail" title="'+value+'">'+value+'</button>'+format+
   (orderLocked(r.m)?'':'<button class="removeLine" data-act="remove" aria-label="Remove '+value+' from order">− Remove</button>');
 }
 if(k==='flightDates'){
  const dates=shortDate(f.start)+'<br>'+shortDate(f.end);
  return digital(r)||fixed(r)||orderLocked(r.m)?dates:'<button data-act="editFlight" aria-label="Edit flight dates for '+esc(name(r))+'">'+dates+'</button>';
 }
 if(k==='days')return '<span>'+value+'</span>';
 if((k==='spots'||k==='weekCount'||k==='perWeek'||weekly)&&!digital(r)&&!fixed(r)&&!orderLocked(r.m)){
  const desc=(weekly?date(weekDate(r,+k.slice(1)))+' spots':label(k))+' for '+r.m.title+' · '+name(r);
  const max=k==='weekCount'?53:k==='spots'?11988:999;
  const missing=weekly&&!flightWeeks(r).includes(+k.slice(1));
  if(missing)return '—';
  const input='<input type="number" inputmode="numeric" min="0" max="'+max+'" step="1" aria-label="'+esc(desc)+'" data-count="'+k+'" placeholder="'+(v==='Var.'?'Var.':'—')+'" value="'+(typeof v==='number'?v:'')+'">';
  if(k==='weekCount')return '<div class="weekControl">'+input+'<button data-act="editWeeks" aria-expanded="false" title="Edit spots by week" aria-label="Edit spots by week for '+esc(name(r))+'">'+down+'</button></div>';
  return input;
 }
 if(k==='total')return '<b class="subtotal" aria-live="polite">'+(v==null?'TBD':value)+'</b>';
 if(k==='rate'&&fixed(r))return spotRates(r);
 return '<span class="'+((k==='change'&&v>0)||(k==='cpmChange'&&(v>0||f.change>0))?'up':'')+'">'+value+'</span>';
}
function updateOrder(r,refreshList=true){
 const placement=$('#selectedList [data-item="'+r.id+'"]')?.closest('section');
 if(refreshList&&placement&&!metricDropdown)refreshPlacement(placement);
 const section=phase===2?$('.makeOrder'):document.getElementById('section-'+r.m.id);
 if(!section)return;
 for(const item of [r,...r.m.scheduleOnly.filter(item=>item.sharedQuote===r)])refreshLine(section,item);
 if(phase===2){
  $('#picks .orderHead span').textContent=units(scheduleRows(r.m).filter(matchMedia));
  orderViewer.refresh();
  return;
 }
 const rows=scheduleRows(r.m);
 section.querySelector('.stats').innerHTML=stats(r.m);
 section.querySelector('[data-section="all"]').outerHTML=totalRow(rows,'Order incl. fees','all');
 const sub=section.querySelector('[data-section="'+r.media+'"]');
 if(sub)sub.outerHTML=totalRow(rows.filter(x=>x.media===r.media),r.media+' total',r.media);
 summary();
}
function refreshLine(section,r){
 const f=facts(r);
 for(const tr of section.querySelectorAll('tr[data-order="'+r.id+'"]:not(.weekDetail)')){
 if(phase===2&&!line(r).on)continue;
 for(const td of tr.querySelectorAll('[data-k]')){
  const k=td.dataset.k,input=td.querySelector('input');
  if(!input){if(!td.querySelector('details[open]'))td.innerHTML=cell(k,r,f)}
  else if(input!==document.activeElement)syncCount(input,f);
 }
 if(tr?.nextElementSibling?.classList.contains('weekDetail')){
  for(const el of tr.nextElementSibling.querySelectorAll('[data-count]'))if(el!==document.activeElement)syncCount(el,f);
 }
 }
}
function updateLine(tr,r){updateOrder(r)}
function showLine(r){
 revealPlacement(r);
 jumpTo(r.m.id);
 const card=$('#picks [data-item="'+r.id+'"]');
 if(card)card.scrollIntoView({block:'nearest'});
}
function candidateMetrics(r){
 const d=digital(r),rate=rateOf(r);
 // New broadcast offers have no scheduled spots yet. Price one spot for comparison.
 const imps=d?r.imps:r.order?.audience??r.submitted??(r.order?.count>0&&r.order.imps!=null?r.order.imps/r.order.count:null);
 const cpm=d||fixed(r)?facts(r).planned:rate!=null&&imps>0?Math.round(rate*1000/imps):null;
 const priceLabel=d?(r.planning?'Draft total':'Flight total'):fixed(r)?'Rate / spot':fieldRate(r)!=null?'Negotiated':r.order&&rate!==r.quote?'Order rate':'Quoted rate';
 return {rate,cpm,audience:imps,priceLabel};
}
function candidateRow(r){
 const d=digital(r),{rate,cpm,audience,priceLabel}=candidateMetrics(r);
 const metric=(label,value)=>'<span><small>'+label+'</small><b>'+value+'</b></span>';
 return '<div data-item="'+r.id+'" class="candidate"><div class="candidateInfo"><b>'+esc(name(r))+'</b>'+
  '<small>'+esc([r.media,timing(r),r.rep,r.planning?'Workbook planning allocation':''].filter(Boolean).join(' · '))+'</small></div>'+
  '<div class="candidateMetrics">'+metric(priceLabel,fixed(r)?spotRates(r):money(rate))+
  metric(d?'Media CPM':'CPM',money(cpm))+metric(d?'Impressions':'Imps / spot',num(audience))+'</div>'+
  '<button class="btn" data-act="choose">Add to order</button></div>';
}
function pickLine(m,t){
 dialog('Add to '+m.title+' order','<div class="bar candidateFilters"><input type="search" aria-label="Find placement for consideration" placeholder="Search considered placements"><select aria-label="Media to add">'+options(['All media','TV','Radio','Digital'],t||'All media')+'</select></div><div id="candidates"></div>',true);
 const list=$('#candidates');
 bindPickerMetrics(m,t||'All media',settings=>{
  const term=$('#modal input').value.toLowerCase().trim(),medium=$('#modal select').value;
  const possible=pool(m).filter(r=>(r.planning||forSchedule(r))&&!r.notesOnly&&(!r.unquoted||fieldRate(r)!=null||r.order)&&!r.unavailable&&!line(r).on&&(medium==='All media'||medium===r.media)&&[name(r),timing(r),r.rep,r.firm].join(' ').toLowerCase().includes(term));
  const matches=possible.filter(r=>withinRanges(r,settings,candidateMetrics));
  const content=channels.map(channel=>{
   const items=matches.filter(r=>r.media===channel);
   if(!items.length)return '';
   const title=medium==='All media'?'<h3>'+channelName[channel]+'</h3>':'';
   return title+sortNegotiations(items,settings,candidateMetrics).map(candidateRow).join('');
  }).join('');
  list.innerHTML=(content||'<p class="empty">No matching placements.</p>')+
   '<div class="empty"><button data-act="more" data-market="'+m.id+'">Consider more placements in Negotiations</button></div>';
  list.scrollTop=0;
  return (matches.length===possible.length?'':matches.length+' of ')+possible.length+' available';
 });
}
function revealOrder(r){
 const area=$('#orderScroll'),tr=area.querySelector('[data-order="'+r.id+'"]');
 if(!tr)return;
 area.scrollLeft=0;
 area.scrollTop+=tr.getBoundingClientRect().top-area.getBoundingClientRect().top-70;
 area.querySelector('.highlighted')?.classList.remove('highlighted');
 tr.classList.add('highlighted');
 const spotsInput=tr.querySelector('[data-count="spots"]');
 if(spotsInput){spotsInput.focus({preventScroll:true});spotsInput.select()}
}
function openPlacementNote(btn,r){
 const source=noteSource(r);
 const original=r.order?.notes;
 if(!source.key)return dialog('Order notes','<div class="info"><p class="fullNote">'+esc(original)+'</p></div>');
 const open=$('#selectedList [data-item="'+r.id+'"] .dealEditor textarea');
 if(open&&!$('#picks').hidden){open.focus({preventScroll:true});return}
 if(drafts[source.id]?.rateEdited||drafts[r.id]?.rateEdited)return message('Finish the open rate edit for this placement first.');
 const panel=document.createElement('form');
 panel.id='placementNote';panel.popover='auto';
 panel.innerHTML='<strong>'+esc(name(r))+'</strong>'+
  (original?'<details><summary>Order notes</summary><p class="fullNote">'+esc(original)+'</p></details>':'')+
  '<label>Placement note<textarea maxlength="5000" rows="4" placeholder="Add note"></textarea></label>'+
  '<div class="bar"><button type="button">Cancel</button><button class="primary">Save</button></div>';
 const text=panel.querySelector('textarea'),version=records[source.id]?.version??0;
 text.value=drafts[source.id]?.note??placementNote(r);
 text.oninput=()=>{
  drafts[source.id]={value:records[source.id]?.rate?decimal(records[source.id].rate/100):'',note:text.value,rateEdited:false};
  cacheNegotiation(source);
 };
 const discard=()=>{
  if(!drafts[source.id])return;
  delete drafts[source.id];cacheNegotiation(source);
 };
 const close=()=>{panel.hidePopover();panel.remove()};
 panel.querySelector('button').onclick=()=>{discard();close()};
 panel.ontoggle=e=>{if(e.newState==='closed')panel.remove()};
 panel.onsubmit=async e=>{
  e.preventDefault();
  if(text.value===placementNote(r)){discard();return close()}
  if(!text.value.trim()&&!placementNote(r))return message('Enter a note.');
  if(source.saving)return;
  panel.inert=true;
  try{
   await persistDecision(source,{version,note:text.value,approve:false});
   discard();
   refreshSharedNote(source);
   close();message('Note saved.');
  }catch(error){message(error.message)}
  finally{panel.inert=false}
 };
 $('main').append(panel);panel.showPopover();
 const rect=btn.getBoundingClientRect();
 panel.style.left=Math.max(6,rect.right-panel.offsetWidth)+'px';
 panel.style.top=Math.max(6,Math.min(rect.bottom+4,innerHeight-panel.offsetHeight-6))+'px';
 text.focus({preventScroll:true});
}
function scheduleClick(btn,act,r,market){
 const m=roster().find(m=>m.id===(market||focusMarket));
 if(['editWeeks','add','remove','choose'].includes(act)&&orderLocked(r?.m||m))return message('Choose Edit in Make order to keep working. Save keeps the current version.');
 if(act==='mediaAll'||act==='mediaNone'){
  for(const el of $$('#schedMedia input'))el.checked=act==='mediaAll';
  return;
 }
 if(act==='mediaCancel'||act==='mediaApply'||act==='showAllMedia'){
  if(act==='mediaApply')schedMedia=new Set($$('#schedMedia input:checked').map(el=>el.value));
  if(act==='showAllMedia')schedMedia=new Set(channels);
  const menu=$('#schedMedia');
  menu.open=false;menu.innerHTML=mediaControls();menu.querySelector('summary').focus();
  if(act==='mediaCancel')return;
  if(!phase)list(true);
  else if(m?.ready&&chosen.has(m.id))activate(m.id);
  return;
 }
 if(act==='clearSearchStatus'){query='';status='All';activate(m.id);return}
 if(act==='editWeeks')toggleWeeks(btn,r);
 if(act==='editFlight')editFlight(r);
 if(act==='closeWeeks')toggleWeeks(btn.closest('tr').previousElementSibling.querySelector('[data-act=editWeeks]'),r);
 if(act==='readNote')openPlacementNote(btn,r);
 if(act==='detail')details(r);
 if(act==='add'&&m)pickLine(m,btn.dataset.media);
 if(act==='more'){modal.close();scope='Combined';location.hash=region+'/0/'+m.id}
 if(act==='sort'){
  const k=btn.dataset.key;
  if(sortKey!==k){sortKey=k;direction=1}else if(direction===1)direction=-1;else sortKey='';
  for(const section of $$('.orderSection'))section.innerHTML=orderSheet(roster().find(m=>m.id===section.dataset.market));
 }
 if(act==='remove'||act==='choose'){
  if(modal.open)modal.close();
  const adding=act==='choose',entry=line(r);
  if(entry.on===adding||adding&&(r.notesOnly||r.unavailable||r.unquoted&&!r.order&&fieldRate(r)==null))return;
  if(phase===2&&(!m||r.m!==m||!(r.planning||orderEligible(r))))return;
  entry.on=adding;
  setConsidered(r,true);
  if(!adding){revealPlacement(r);schedMedia.add(r.media);$('#schedMedia').innerHTML=mediaControls()}
  if(adding){
   entry.scheduled=true;
   if(!digital(r)&&!fixed(r)&&!entry.count&&!r.restore)distribute(entry,flightWeeks(r).slice(0,1),1);
  }
  queueSchedule(r.m);
  if(phase===2){orderViewer.membership(r,adding);return}
  const section=document.getElementById('section-'+r.m.id);
  section.innerHTML=orderSheet(r.m);summary();
  if(r.m.id===focusMarket){
   const y=$('#selectedList').scrollTop;
   activate(r.m.id);$('#selectedList').scrollTop=y;
  }
  if(adding)revealOrder(r);
  else message('Removed from the order. Add it back from the placement list.');
 }
 if(act==='goPlan'||act==='goNeg'){
  modal.close();const item=byId.get(btn.dataset.id);findRow=act==='goNeg'?noteSource(item).id:item.id;chosen.add(item.m.id);
  if(act==='goPlan'){setConsidered(item,true);schedMedia.add(item.media);picksHidden=false;location.hash=region+'/1'}
  else{
   scope='Combined';collapsed.clear();schedMedia.add(item.media);
   if(!matchesSearch(item))query='';
   if(!matchesStatus(item))status='All';
   location.hash=region+'/0';
  }
 }
}

// These are view settings only. Keep the placement and order arrays in sheet order.
const metricViews=new Map(),placementViews=new Map(),pickerViews=new Map();
// Market controls supply defaults. A media header can override just the sort or just the ranges.
const placementKey=(id,t)=>id+'/'+t;
const placementDefaults=new Map();
const emptyMetrics={sort:'',direction:1,ranges:{}};
function metricSettings(key){
 if(!phase)return metricViews.get(key)||emptyMetrics;
 const defaults=metricViews.get(placementDefaults.get(key))||emptyMetrics;
 return {...defaults,...placementViews.get(key)};
}
function saveMetricSettings(key,settings,focus){
 const filterChange=focus==='[data-act=metricFilter]';
 if(phase){
  const local=placementViews.get(key)||{};
  local.closed=!!settings.closed;
  if(filterChange)local.ranges=settings.ranges;
  else if(focus!=='fold'){
   local.sort=settings.sort;
   local.direction=settings.direction;
  }
  placementViews.set(key,local);
  if(focus!=='fold')pickerViews.delete(key);
  return;
 }
 for(const id of pickerViews.keys()){
  const market=roster().find(m=>id.startsWith(m.id+'/'));
  if((placementDefaults.get(id)??market?.title)===key)pickerViews.delete(id);
 }
 if(settings.sort||Object.keys(settings.ranges).length)metricViews.set(key,settings);
 else metricViews.delete(key);
 // A new market-wide choice supersedes narrower choices for the same control.
 if(group==='Market')focusMarket=roster().find(m=>m.title===key)?.id||focusMarket;
 for(const [id,local] of placementViews){
  if(placementDefaults.get(id)!==key)continue;
  if(filterChange)delete local.ranges;
  else{delete local.sort;delete local.direction}
 }
}
function clearViewSettings(){
 metricViews.clear();
 placementViews.clear();
 placementDefaults.clear();
 pickerViews.clear();
}
const metricFields=[
 ['audience','Audience',false],['rate','Rate',true],['cpm','CPM',true],
 ['quote',''+boot.year+' quote',true],['submitted','Imps/spot',false],['quoteCPM','Quote CPM',true]
];
const metricGroup=r=>({Market:r.m.title,Rep:r.rep,'Rep firm':r.firm,Channel:r.media,Station:r.station})[group]||'Unassigned';
function currentMetrics(r){
 const ordered=phase===2||(phase===1&&line(r).on);
 const rate=ordered?rateOf(r):fieldRate(r)??r.quote;
 const basis=digital(r)?r.imps:r.submitted;
 const fee=digital(r)?r.terms?.bp:null;
 const media=fee!=null&&rate!=null?Math.round(rate*10000/(10000+fee)):rate;
 const cpm=ordered?facts(r).planned:fieldRate(r)!=null&&basis?Math.round(media*1000/basis):r.cpm;
 return {rate,cpm,audience:r.imps,quote:r.quote,submitted:digital(r)?null:r.submitted,quoteCPM:r.cpm};
}
const matchesMetrics=r=>withinRanges(r,metricViews.get(metricGroup(r)));
function withinRanges(r,settings,read=currentMetrics){
 if(!settings||!Object.keys(settings.ranges).length)return true;
 const values=read(r);
 return Object.entries(settings.ranges).every(([k,{min,max}])=>
  Number.isFinite(values[k])&&(min==null||values[k]>=min)&&(max==null||values[k]<=max));
}
function sortNegotiations(items,settings,read=currentMetrics){
 const {sort,direction}=settings;
 if(!sort)return items;
 return items.map(r=>({r,value:read(r)[sort]})).sort((a,b)=>
  a.value==null||b.value==null?Number(a.value==null)-Number(b.value==null):direction*(a.value-b.value)
 ).map(item=>item.r);
}
function mediaBlocks(items,settings){
 return channels.map(mediaType=>{
  const rows=items.filter(r=>r.media===mediaType);
  if(!rows.length)return '';
  const title=channelName[mediaType];
  return '<div class="mediaBlock" data-medium="'+mediaType+'" role="group" aria-label="'+title+'">'+
   '<h3>'+title+' <small>'+rows.length+'</small></h3>'+
   sortNegotiations(rows,settings).map(record).join('')+'</div>';
 }).join('');
}
function metricButtons(fields){
 return fields.map(([field,label])=>
  '<button data-act="metricSort" data-field="'+field+'">'+label+'<i aria-hidden="true"></i></button>').join('');
}
function metricHeader(key,total,count,savedCount,closed,settings,title=key){
 const {sort,direction,ranges}=settings,active=Object.keys(ranges).length;
 const titles=metricButtons(metricFields.slice(0,3));
 const sortOptions=fields=>fields.map(([field,label])=>[1,-1].map(d=>
  '<option value="'+field+':'+d+'" '+(sort===field&&direction===d?'selected':'')+'>'+label+(d===1?' ↑ Low to high':' ↓ High to low')+'</option>').join('')).join('');
 const summary=Object.entries(ranges).map(([k,{min,max}])=>{
  const [,label,currency]=metricFields.find(([field])=>field===k),format=currency?money:num;
  return label+' '+(min==null?'≤ '+format(max):max==null?'≥ '+format(min):format(min)+' – '+format(max));
 }).join(', ');
 const sortMenu=(compact,fields)=>'<label class="'+(compact?'compactSort':'quoteSort')+'"><b></b><i aria-hidden="true"></i>'+down+
  '<select aria-label="Sort '+esc(title)+(compact?'':' by '+boot.year+' quote metrics')+'"><option value="">Sheet order</option>'+sortOptions(fields)+'</select></label>';
 const countText=(active?count+' of '+total:count)+(phase?'':total===1?' placement':' placements');
 return '<div class="group" data-key="'+esc(key)+'">'+
  '<button class="marketFold" data-act="'+(phase?'foldMedia':'fold')+'" data-key="'+esc(key)+'" aria-expanded="'+!closed+'">'+(closed?next:down)+
  '<b title="'+esc(title)+'">'+esc(title)+'</b><small>'+countText+'</small>'+(phase?'':'<small>'+savedCount+' saved</small>')+'</button>'+
  '<div class="marketTools" role="group" aria-label="'+esc(title)+' sort and filter">'+titles+
  sortMenu(false,metricFields.slice(3))+(phase?sortMenu(true,metricFields):'')+
  '<button data-act="metricFilter" aria-expanded="false" title="'+esc(summary||'Filter by value')+'" aria-label="Filter '+esc(title)+' by value" aria-pressed="'+!!active+'">'+filter+' Filter<span>'+(active||'')+'</span>'+down+'</button>'+
  '</div></div>';
}
function showSort(header,{sort,direction}=metricSettings(header.dataset.key),fields=metricFields){
 const arrow=direction===1?'↑':'↓',description=direction===1?'Low to high':'High to low';
 for(const control of header.querySelectorAll('[data-field]')){
  const active=control.dataset.field===sort;
  control.setAttribute('aria-pressed',String(active));
  control.querySelector('i').textContent=active?arrow:'↕';
  control.title=fields.find(([k])=>k===control.dataset.field)[1]+(active?' · '+description:' · Sort');
  control.setAttribute('aria-label',control.title);
 }
 for(const menu of header.querySelectorAll('.quoteSort,.compactSort')){
  const compact=menu.classList.contains('compactSort');
  const label=metricFields.slice(compact?0:3).find(([k])=>k===sort)?.[1];
  menu.dataset.active=String(!!label);
  const placeholder=compact?'Sort':''+boot.year+' quote';
  menu.title=label?label+' · '+description:menu.querySelector('select').getAttribute('aria-label');
  menu.querySelector('b').textContent=label||placeholder;
  menu.querySelector('i').textContent=label?arrow:'';
  menu.querySelector('select').value=label?sort+':'+direction:'';
 }
}
// Each left-hand media section has its own view. Keep every card mounted while filtering.
// Explicit navigation and removing an order line must leave that card reachable.
function revealPlacement(r){
 const key=placementKey(r.m.id,r.media);
 placementDefaults.set(key,metricGroup(r));
 const local=placementViews.get(key)||{};
 if(!withinRanges(r,metricSettings(key)))local.ranges={};
 local.closed=false;
 placementViews.set(key,local);
 if(!matchesSearch(r))query='';
 if(!matchesStatus(r))status='All';
}
function placementSection(id,t,rows){
 const items=rows.filter(r=>r.media===t);
 if(!items.length)return '';
 const key=placementKey(id,t);
 const sources=new Set(items.map(metricGroup));
 // A mixed-rep section has no single rep header whose settings could represent it.
 if(sources.size===1)placementDefaults.set(key,metricGroup(items[0]));
 else placementDefaults.delete(key);
 const settings=metricSettings(key);
 return '<section data-medium="'+t+'">'+metricHeader(key,items.length,items.length,0,settings.closed,settings,channelName[t])+
  '<div class="placementRows">'+items.map(record).join('')+
  '<div class="empty" hidden>No matches. <button data-act="metricClear">Clear ranges</button></div></div></section>';
}
const originalPlacementOrder=new WeakMap();
function refreshPlacement(section,refreshHeader=true){
 const header=section.querySelector('.group'),key=header.dataset.key,settings=metricSettings(key);
 const block=section.querySelector('.placementRows');
 const cards=Array.from(block.querySelectorAll('article'));
 let count=0;
 for(const card of cards){
  card.hidden=!withinRanges(byId.get(card.dataset.item),settings);
  if(!card.hidden)count++;
 }
 block.hidden=!!settings.closed;
 block.querySelector('.empty').hidden=!!count;
 if(refreshHeader)header.outerHTML=metricHeader(key,cards.length,count,0,settings.closed,settings,channelName[section.dataset.medium]);
 const current=section.querySelector('.group');
 showSort(current);
 if(!originalPlacementOrder.has(block))originalPlacementOrder.set(block,cards.map(card=>byId.get(card.dataset.item)));
 reorderCards(block,settings,originalPlacementOrder.get(block));
 return current.querySelector('[data-act=metricFilter]');
}
function reorderCards(block,settings,source){
 const cards=new Map(Array.from(block.querySelectorAll('article'),el=>[el.dataset.item,el]));
 const items=source.filter(r=>cards.has(r.id));
 let cursor=block.querySelector('article');
 for(const item of sortNegotiations(items,settings)){
  const node=cards.get(item.id);
  if(node!==cursor)block.insertBefore(node,cursor);
  cursor=node.nextElementSibling;
 }
}
function updateMetricView(key,settings,focus){
 const area=$(phase?'#selectedList':'#list');
 const header=Array.from(area.querySelectorAll('.group')).find(h=>h.dataset.key===key);
 saveMetricSettings(key,settings,focus);
 if(phase){
  const trigger=refreshPlacement(header.parentElement,focus==='[data-act=metricFilter]');
  if(focus==='[data-act=metricFilter]'&&!metricDropdown)trigger.focus({preventScroll:true});
  return trigger;
 }
 if(focus==='[data-act=metricFilter]'){
  list(false,header);
  const trigger=Array.from(area.querySelectorAll('.group')).find(h=>h.dataset.key===key)?.querySelector(focus);
  if(!metricDropdown)trigger?.focus({preventScroll:true});
  return trigger;
 }
 // Keep the sticky header and existing cards mounted. Reorder only this market's media blocks.
 showSort(header);
 const source=regionRows();
 for(const block of header.parentElement.querySelectorAll('.mediaBlock'))reorderCards(block,settings,source);
}
let metricDropdown;
function closeMetricFilters(restore=false){
 if(!metricDropdown)return;
 const {trigger,form,events}=metricDropdown;
 metricDropdown=null;
 queueMicrotask(flushOffers);
 events.abort();
 form.remove();
 trigger.setAttribute('aria-expanded','false');
 trigger.removeAttribute('aria-controls');
 if(restore)trigger.focus({preventScroll:true});
}
function positionMetricFilters(){
 const {trigger,form}=metricDropdown;
 if(!trigger.isConnected)return closeMetricFilters();
 const rect=trigger.getBoundingClientRect(),bounds=trigger.closest('.scroll,dialog').getBoundingClientRect();
 if(rect.bottom<bounds.top||rect.top>bounds.bottom)return closeMetricFilters();
 const below=innerHeight-rect.bottom-12,above=rect.top-12;
 const up=below<form.scrollHeight+2&&above>below;
 form.style.maxHeight=Math.max(0,up?above:below)+'px';
 form.style.left=Math.max(8,Math.min(innerWidth-8,rect.right)-form.offsetWidth)+'px';
 form.style.top=(up?rect.top-4-form.offsetHeight:rect.bottom+4)+'px';
}
function openMetricFilters(key,button,{fields=metricFields,settings=metricSettings(key),applyRanges}={}){
 const toggle=metricDropdown?.trigger===button;
 closeMetricFilters();
 if(toggle)return;
 const inputs=fields.map(([field,label,currency])=>{
  const range=settings.ranges[field]||{};
  const caption=field==='submitted'?''+boot.year+' imps/spot':label;
  const bounds=['min','max'].map(side=>{
   const value=range[side];
   return '<input type="text" autocomplete="off" inputmode="'+(currency?'decimal':'numeric')+'" name="'+field+'-'+side+'" aria-label="'+caption+' '+(side==='min'?'minimum':'maximum')+'" value="'+(value==null?'':currency?decimal(value/100):value)+'" placeholder="'+(currency?'$':'Any')+'">';
  }).join('');
  return '<div class="rangeRow"><b>'+caption+'</b>'+bounds+'</div>';
 }).join('');
 const form=document.createElement('form');
 form.id='metricForm';
 form.setAttribute('aria-label',button.getAttribute('aria-label'));
 form.innerHTML='<div class="rangeRow"><b>Metric</b><b>Minimum</b><b>Maximum</b></div>'+inputs+
  '<p id="rangeMessage" role="alert"></p><div class="rangeFooter"><output></output><button type="button" id="clearMetrics">Clear ranges</button></div>';
 const owner=button.closest('dialog');
 (owner||document.body).append(form);
 const events=new AbortController(),options={signal:events.signal,capture:true};
 metricDropdown={trigger:button,form,events};
 owner?.addEventListener('close',()=>closeMetricFilters(),{signal:events.signal});
 function anchor(trigger){
  if(!trigger)return closeMetricFilters();
  metricDropdown.trigger=trigger;
  trigger.setAttribute('aria-expanded','true');
  trigger.setAttribute('aria-controls',form.id);
  form.querySelector('output').textContent=trigger.closest('.group,.pickerTools').querySelector('.marketFold small,.pickerCount').textContent;
  positionMetricFilters();
 }
 function outside(e){
  if(!form.contains(e.target)&&!metricDropdown.trigger.contains(e.target))closeMetricFilters();
 }
 for(const event of ['pointerdown','focusin','click'])document.addEventListener(event,outside,options);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closeMetricFilters(true)}
 },options);
 window.addEventListener('resize',positionMetricFilters,options);
 document.addEventListener('scroll',positionMetricFilters,options);
 const message=form.querySelector('#rangeMessage');
 function invalid(input,text){
  input.setAttribute('aria-invalid','true');
  message.textContent=text;
  positionMetricFilters();
 }
 function apply(){
  message.textContent='';
  for(const input of form.querySelectorAll('[aria-invalid]'))input.removeAttribute('aria-invalid');
  const ranges={};
  for(const [field,label,currency] of fields){
   const range={};
   for(const side of ['min','max']){
    const input=form.elements.namedItem(field+'-'+side);
    let raw=input.value.trim();
    if(!raw)continue;
    if(currency)raw=raw.replace(/^\$\s*/,'');
    const number=Number(raw.replaceAll(',',''));
    const value=currency?Math.round(number*100):number;
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw)||!Number.isSafeInteger(value)||(!currency&&raw.includes('.'))){
     return invalid(input,label+': enter '+(currency?'an amount with up to two decimals.':'a whole number.'));
    }
    range[side]=value;
   }
   if(range.min!=null&&range.max!=null&&range.min>range.max){
    return invalid(form.elements.namedItem(field+'-min'),label+' minimum exceeds maximum.');
   }
   if(Object.keys(range).length)ranges[field]=range;
  }
  if(applyRanges){applyRanges(ranges);anchor(button);return}
  if(!phase)collapsed.delete(key);
  anchor(updateMetricView(key,{...metricSettings(key),closed:false,ranges},'[data-act=metricFilter]'));
 }
 form.oninput=apply;
 form.onsubmit=e=>e.preventDefault();
 form.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.matches('input')){
   e.preventDefault();
   if(!message.textContent)closeMetricFilters(true);
  }
 };
 form.querySelector('#clearMetrics').onclick=()=>{
  for(const input of form.querySelectorAll('input'))input.value='';
  apply();
  form.querySelector('input').focus({preventScroll:true});
 };
 anchor(button);
 form.querySelector('input').focus({preventScroll:true});
}
function nextMetricSort(settings,field){
 const initial=field==='audience'?-1:1;
 const same=settings.sort===field;
 const sort=same&&settings.direction!==initial?'':field;
 return {...settings,sort,direction:same?-settings.direction:initial};
}
// Keep picker changes local. Start with the comparable current-price settings from the placement pane.
function pickerSettings(m,media){
 const key=placementKey(m.id,media);
 if(pickerViews.has(key))return pickerViews.get(key);
 const defaults=metricViews.get(placementDefaults.get(key)??m.title)||emptyMetrics;
 const {sort,direction,ranges}={...defaults,...placementViews.get(key)};
 const current={};
 for(const field of ['rate','cpm','audience'])if(ranges[field])current[field]=ranges[field];
 if(!current.audience&&ranges.submitted)current.audience=ranges.submitted;
 return {sort:sort==='submitted'?'audience':['rate','cpm','audience'].includes(sort)?sort:'',direction,ranges:current};
}
function bindPickerMetrics(m,media,render){
 const tools=document.createElement('div');
 tools.className='pickerTools';
 tools.innerHTML='<small class="pickerCount" aria-live="polite"></small><div class="marketTools" role="group" aria-label="Sort and filter placements"></div>';
 const menu=tools.querySelector('.marketTools');
 const count=tools.querySelector('.pickerCount');
 modal.classList.add('placementPicker');
 modal.querySelector('.candidateFilters').after(tools);
 let settings,fields,trigger;
 function refresh(){
  const active=Object.keys(settings.ranges).length;
  trigger.setAttribute('aria-pressed',String(!!active));
  trigger.querySelector('span').textContent=active||'';
  showSort(menu,settings,fields);
  count.textContent=render(settings);
 }
 function update(next){
  settings=next;
  pickerViews.set(placementKey(m.id,media),settings);
  refresh();
 }
 function selectMedium(value){
  media=value;
  settings=pickerSettings(m,media);
  const d=media==='Digital';
  fields=[['rate',d?'Flight total':'Rate',true],['cpm',d?'Media CPM':'CPM',true],['audience',d||media==='All media'?'Impressions':'Imps / spot',false]];
  menu.innerHTML=metricButtons(fields)+'<button data-act="metricFilter" aria-label="Filter placements by value" aria-expanded="false">'+filter+' Filter<span></span>'+down+'</button>';
  trigger=menu.querySelector('[data-act=metricFilter]');
  trigger.onclick=()=>openMetricFilters(null,trigger,{fields,settings,applyRanges:ranges=>update({...settings,ranges})});
  for(const button of menu.querySelectorAll('[data-field]'))button.onclick=()=>update(nextMetricSort(settings,button.dataset.field));
  refresh();
 }
 const search=modal.querySelector('input[type=search]'),select=modal.querySelector('.candidateFilters select');
 search.oninput=refresh;
 if(select)select.onchange=()=>selectMedium(select.value);
 selectMedium(media);
}
function bindMetricTools(){
 const area=$(phase?'#selectedList':'#list');
 if(phase)for(const section of area.querySelectorAll('section'))refreshPlacement(section);
 area.onclick=e=>{
  const button=e.target.closest('[data-act=metricSort],[data-act=metricFilter],[data-act=metricClear],[data-act=foldMedia]');
  if(!button)return;
  const key=button.closest('section').querySelector('.group').dataset.key;
  const settings=metricSettings(key),field=button.dataset.field;
  if(button.dataset.act==='foldMedia'){
   const closed=!settings.closed;
   updateMetricView(key,{...settings,closed},'fold');
   button.setAttribute('aria-expanded',String(!closed));
   button.querySelector('svg').outerHTML=closed?next:down;
   return;
  }
  if(button.dataset.act==='metricFilter')return openMetricFilters(key,button);
  if(button.dataset.act==='metricClear')return updateMetricView(key,{...settings,ranges:{}},'[data-act=metricFilter]');
  updateMetricView(key,nextMetricSort(settings,field),'[data-field="'+field+'"]');
 };
 area.onchange=e=>{
  const select=e.target;
  if(!select.matches('.marketTools select'))return;
  const key=select.closest('.group').dataset.key;
  const [sort,d]=select.value.split(':');
  updateMetricView(key,{...metricSettings(key),sort,direction:Number(d)||1},'.quoteSort select');
 };
}

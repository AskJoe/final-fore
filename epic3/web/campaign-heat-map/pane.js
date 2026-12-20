const splitPane = $('.space');
const paneDivider = $('#paneDivider');
const splitKey = storageKey + '-pane-width';
const minPickerWidth = 420;
const minPreviewWidth = 460;
let pickerFraction = 0.47;
let resizing = null;
try {
  const saved = Number(localStorage.getItem(splitKey));
  if (saved > 0 && saved < 1) pickerFraction = saved;
} catch {}

function resizePanes() {
  const width = splitPane.clientWidth;
  if (!width || !paneDivider.offsetWidth) return;
  const max = width - paneDivider.offsetWidth - minPreviewWidth;
  const value = Math.max(minPickerWidth, Math.min(max, Math.round(width * pickerFraction)));
  splitPane.style.setProperty('--picker-width', value + 'px');
  const percent = pixels => Math.round(pixels * 100 / width);
  paneDivider.setAttribute('aria-valuemin', percent(minPickerWidth));
  paneDivider.setAttribute('aria-valuemax', percent(max));
  paneDivider.setAttribute('aria-valuenow', percent(value));
  paneDivider.setAttribute('aria-valuetext', percent(value) + '% for offers');
}

function setPickerWidth(pixels) {
  const width = splitPane.clientWidth;
  const max = width - paneDivider.offsetWidth - minPreviewWidth;
  pickerFraction = Math.max(minPickerWidth, Math.min(max, pixels)) / width;
  resizePanes();
}

function savePaneWidth() {
  try { localStorage.setItem(splitKey, String(pickerFraction)); } catch {}
}

paneDivider.addEventListener('pointerdown', event => {
  if (event.button !== 0 || resizing) return;
  const startWidth = $('#picker').getBoundingClientRect().width;
  resizing = { id: event.pointerId, startX: event.clientX, startWidth };
  paneDivider.setPointerCapture(event.pointerId);
  paneDivider.focus({ preventScroll: true });
  splitPane.classList.add('resizing');
  event.preventDefault();
});

paneDivider.addEventListener('pointermove', event => {
  if (resizing?.id !== event.pointerId) return;
  setPickerWidth(resizing.startWidth + event.clientX - resizing.startX);
});

paneDivider.addEventListener('lostpointercapture', event => {
  if (resizing?.id !== event.pointerId) return;
  resizing = null;
  splitPane.classList.remove('resizing');
  savePaneWidth();
});

paneDivider.addEventListener('keydown', event => {
  const current = $('#picker').offsetWidth;
  const widths = { ArrowLeft: current - 24, ArrowRight: current + 24, Home: 0, End: splitPane.clientWidth };
  if (!Object.hasOwn(widths, event.key)) return;
  event.preventDefault();
  setPickerWidth(widths[event.key]);
  savePaneWidth();
});

const resizeObserver=new ResizeObserver(resizePanes);
resizeObserver.observe(splitPane);
signal.addEventListener('abort',()=>resizeObserver.disconnect(),{once:true});

const orderDocument = $('#orderDocument');
const orderRoot=orderDocument.attachShadow({mode:'open'});
const orderScroller = $('#orderScroller');
const orderAssets = /*ORDER_ASSETS*/ null;
let previewMode = 'order';
let digitalMode = false;
let zoomMode = editor.zoom?.mode??'fit';
const minimumZoom = 25, maximumZoom = 250, zoomStep = 25;
let printedSelection = '';
let orderLines = [];
let orderActions = new Map();

function broadcastPreview(line, offer, tier) {
  const target = tier ? proposedRate(tier) : null;
  return {
    line,
    actions: {
      rate: !editor.savedOnly && tier && canNegotiate(tier) ? id(tier) : null,
      target: target == null ? null : usd(target,true),
      needsNegotiation: editor.proposal && offerStatus(offer)==='Negotiate',
      spots: editor.savedOnly || offer.fixed || offer.status === 'Excluded' ? null : id(offer),
    },
  };
}

function printLines(offer) {
  const reference = pick(offer);
  const original = originalDates[offer.id] ?? {};
  const current = draft(offer);
  if (reference?.original && Object.keys(original).length === Object.keys(current).length &&
      Object.keys(original).every(date => original[date] === current[date])) {
    const originalLine=reference.original;
    const line=originalLine.rate===offer.rate?originalLine:
      {...originalLine,rate:offer.rate,amount:originalLine.amount==null?null:offer.rate*(originalLine.quantity??0)};
    return [broadcastPreview(line,offer,offer)];
  }
  const scheduled = schedulePrice(offer,current).lines;
  const groups = scheduled.length ? scheduled : [{tier:offer,count:null,weekly:[],dates:[],days:new Set()}];
  return groups.map(({tier,count,weekly,dates,days},index)=>{
    const first = weekly.findIndex(Boolean);
    const last = weekly.findLastIndex(Boolean);
    const activeWeeks=weekly.filter(Boolean);
    const sortedDates=dates.slice().sort();
    const indices=days.size?[...days].sort((a,b)=>a-b):scheduleDays(offer);
    const labels=indices.map(day=>['M','Tu','W','Th','F','Sa','Su'][day]).join('/');
    const runDays=labels==='M/Tu/W/Th/F'?'M-F':labels==='M/Tu/W/Th/F/Sa/Su'?'M-Su':labels;
    const clock=minutes=>time(minutes).replace(' AM','A').replace(' PM','P');
    const window=offer.days.length?runDays+' '+clock(offer.start)+'–'+clock(offer.end):'';
    const name=programName(offer);
    const part=offer.start<600?'Morning drive':offer.start<900?'Midday':'Afternoon drive';
    const isRadio=offer.medium==='Radio';
    const audience=tier?.audience??offer.audience;
    const line = {
      id:offer.id+':schedule:'+index, marketId:data.marketId, media:offer.medium,
      station:reference?.station||offer.station,
      program:!window?(reference?.original.program||name):
        isRadio?(offer.genre||'Radio')+' · '+(name===(offer.genre||'Radio')?part:name)+' · '+window:name+' · '+window,
      days:runDays, start:sortedDates[0]||'TBD', end:sortedDates.at(-1)||'TBD',
      quantity:count, rate:tier?.rate??null, audience:audience||null,
      impressions:count!=null&&audience>0?Math.round(audience*count):null,
      spotsPerWeek:activeWeeks.length&&activeWeeks.every(n=>n===activeWeeks[0])?activeWeeks[0]:null,
      weeks:activeWeeks.length||null,
      workbook:first>=0?{weekly:weekly.slice(first,last+1).join(' ')}:undefined,
      plan:isRadio&&offer.genre?{genre:offer.genre}:undefined,
      noCharge:false, amount:null, format:'', notes:'',
    };
    return broadcastPreview(line,offer,tier);
  });
}

function applyOrderZoom() {
  const width = orderScroller.clientWidth;
  const fitted = width > 0 ? Math.min(100, Math.floor(width / 816 * 100)) : 100;
  const percent = zoomMode === 'fit' ? fitted : zoomMode;
  if(editor.zoom)editor.zoom.mode=zoomMode;
  orderDocument.style.zoom = percent / 100;
  $('#zoomReset').textContent = percent + '%';
  $('#zoomReset').setAttribute('aria-label', percent + '% zoom, reset to 100%');
  $('#zoomFit').setAttribute('aria-pressed', String(zoomMode === 'fit'));
  $('#zoomOut').disabled = percent <= minimumZoom;
  $('#zoomIn').disabled = percent >= maximumZoom;
}

function stepZoom(direction) {
  const current = parseFloat(orderDocument.style.zoom) * 100;
  const next = (direction > 0 ? Math.floor(current / zoomStep) : Math.ceil(current / zoomStep)) * zoomStep +
    direction * zoomStep;
  zoomMode = Math.max(minimumZoom, Math.min(maximumZoom, next));
  applyOrderZoom();
}

$('#zoomOut').onclick = () => stepZoom(-1);
$('#zoomIn').onclick = () => stepZoom(1);
$('#zoomReset').onclick = () => { zoomMode = 100; applyOrderZoom(); };
$('#zoomFit').onclick = () => { zoomMode = 'fit'; applyOrderZoom(); };

const zoomObserver=new ResizeObserver(applyOrderZoom);
zoomObserver.observe(orderScroller);
signal.addEventListener('abort',()=>zoomObserver.disconnect(),{once:true});

function refreshOrderSelection() {
  const checked = offers.filter(selected).sort((a, b) =>
    (pick(a)?.row ?? Infinity) - (pick(b)?.row ?? Infinity) ||
    a.station.localeCompare(b.station) || a.start - b.start);
  const digital=data.digital.filter(line=>state.digitalOn.includes(line.id));
  const counts={TV:0,Radio:0,Both:checked.length,Digital:digital.length};
  for(const offer of checked)counts[offer.medium]++;
  for(const badge of $$('[data-media-count]')){
    const count=counts[badge.dataset.mediaCount];
    badge.hidden=count===0;
    badge.textContent=String(count);
    badge.parentElement.setAttribute('aria-description',count+' checked '+(count===1?'placement':'placements'));
  }
  const broadcast = checked.flatMap(printLines);
  orderActions = new Map(broadcast.map(({line,actions})=>[line.id,actions]));
  orderLines = [...broadcast.map(({line})=>line), ...digital.map(line => ({
    ...line, marketId: data.marketId,
  }))];
  const total=heatMapOrder.totalDue(orderLines);
  editor.onSelectionTotal(total.amount,total.unpriced);
}

function drawOrder() {
  $('#orderEmpty').hidden=orderLines.length!==0;
  orderDocument.hidden=orderLines.length===0;
  const signature = JSON.stringify([orderLines,[...orderActions]]);
  if (signature === printedSelection) return;
  printedSelection = signature;
  if (!orderLines.length) return;
  const order = {
    ...data.order, start: data.order.start || data.campaign.start,
    end: data.order.end || data.campaign.end, lines:orderLines,
  };
  const rendered=new DOMParser().parseFromString(heatMapOrder.markup(order,orderAssets.logo,market,orderAssets.style,orderActions,editor.proposal),'text/html');
  const style=document.createElement('style');
  style.textContent=Array.from(rendered.head.querySelectorAll('style'),node=>node.textContent)
    .join('\n').replace(/\b(?:html|body)\b/g,'.order-sheet');
  const sheet=document.createElement('div');
  sheet.className='order-sheet';
  sheet.append(...rendered.body.childNodes);
  orderRoot.replaceChildren(style,sheet);
}

orderRoot.addEventListener('click',event=>{
  const placement=event.target.closest('[data-order-placement]');
  if(placement){editor.editPlacement?.(placement.dataset.orderPlacement);return}
  const button=event.target.closest('[data-order-edit]');
  if(!button)return;
  const offer=offers[Number(button.dataset.orderOffer)];
  if(button.dataset.orderEdit==='rate')detail(offer,true);
  else editFlight(offer);
});

function drawRightPane() {
  const showOrder = previewMode === 'order';
  $('#week').hidden = showOrder;
  $('#orderPane').hidden = !showOrder;
  $('#orderHeader').hidden = !showOrder;
  if (showOrder) {
    drawOrder();
    applyOrderZoom();
  }
}

const editLines=new Map(editor.lines.map(line=>[line.id,line]));
function pickOrderId(offer){return pick(offer)?.original?.id}
function placementEditButton(id,name){
  return editLines.has(id)?'<button type="button" class="link" data-edit-saved="'+esc(id)+'" aria-label="Edit '+esc(name)+'">Edit</button>':'';
}
const digitalList = $('#digitalList');
for (const gross of [true, false]) {
  const lines = data.digital.filter(line => (line.feeBasisPoints == null) === gross);
  if (!lines.length) continue;
  const heading = gross ? 'Gross' : 'Net';
  digitalList.insertAdjacentHTML('beforeend', '<section class="digitalGroup" aria-label="' + heading + ' digital placements"><h3>' + heading + '</h3>' +
    lines.map(line => {
      const name = line.program === 'Core Display' ? 'Display' : line.program;
      const control='digital-check-'+data.digital.indexOf(line);
      return '<div class="digitalLine"><label class="digitalChoice" for="'+control+'"><input id="'+control+'" type="checkbox" data-digital-id="'+esc(line.id)+'">' +
        '<span><strong>'+esc(name)+'</strong><small>'+esc(line.format)+'</small>' +
        '<small>'+short(line.start)+'–'+short(line.end)+' · '+esc(line.days)+'</small></span></label>' +
        '<span class="digitalAmount"><strong>'+usd(line.cost,true)+'</strong><small>' +
        (line.fee?usd(line.fee,true)+' fee included':'Gross media')+'</small>'+placementEditButton(line.id,name)+'</span></div>';
    }).join('') + '</section>');
}

function drawPickerMode() {
  $('#broadcastPicker').hidden = digitalMode;
  $('#digitalPicker').hidden = !digitalMode;
  $('#digitalMode').setAttribute('aria-pressed', String(digitalMode));
  if (!digitalMode) return;
  const picked = data.digital.filter(line => state.digitalOn.includes(line.id));
  $('#digitalSelection').textContent = data.digital.length
    ? picked.length + ' of ' + data.digital.length + ' checked · ' + usd(sum(picked, line => line.cost), true)
    : 'No saved digital placements';
  for (const input of digitalList.querySelectorAll('input')) input.checked = state.digitalOn.includes(input.dataset.digitalId);
  $('#selectDigital').disabled = picked.length === data.digital.length;
  $('#clearDigital').disabled = picked.length === 0;
}

$('#digitalMode').onclick = () => {
  digitalMode = true;
  previewMode = 'order';
  view = 'map';
  focus = null;
  weekIndex = null;
  draw();
};

digitalList.addEventListener('change', event => {
  const input = event.target;
  const id = input.dataset.digitalId;
  if (!id) return;
  saveChange(() => {
    state.digitalOn = data.digital.filter(line => line.id === id ? input.checked : state.digitalOn.includes(line.id)).map(line => line.id);
  }, input.checked ? 'Digital line added to the order preview' : 'Digital line removed from the order preview');
});
$('#selectDigital').onclick = () => saveChange(() => { state.digitalOn = data.digital.map(line => line.id); });
$('#clearDigital').onclick = () => saveChange(() => { state.digitalOn = []; });

const inlinePlacement=$('#inlinePlacement');
let formId=null;
$('#picker').addEventListener('click',event=>{
  const trigger=event.target.closest('[data-edit-saved]');
  if(!trigger)return;
  if(formId){
    inlinePlacement.querySelector('[role="status"]').textContent='Save or cancel this placement before editing another.';
    inlinePlacement.querySelector('input,textarea')?.focus();
    return;
  }
  const line=editLines.get(trigger.dataset.editSaved);
  if(!line)return;
  formId=line.id;
  editor.onEditing(true);
  const priceField=line.price?'amount':line.simple?'rate':null;
  const priceLabel=priceField==='amount'?'Order total':'Rate per spot';
  const price=priceField?'<label>'+priceLabel+' ($)<input type="number" name="'+priceField+'" required min="0.01" max="1000000" step="0.01" value="'+(line[priceField]/100).toFixed(2)+'"></label>':'';
  const weekly=line.weeks?'<label>Spots by week<input name="weeks" required value="'+esc(line.weeks)+'"></label>':'';
  inlinePlacement.innerHTML='<form class="wb-inline-placement" aria-label="Edit placement"><strong>'+esc(line.placement)+'</strong>'+price+weekly+
    '<label>Notes<textarea name="notes" rows="2" maxlength="5000">'+esc(line.notes||'')+'</textarea></label>'+
    '<div class="inline"><button class="primary" type="submit">Save placement</button><button class="link" type="button">Cancel</button><span role="status"></span></div></form>';
  const form=inlinePlacement.querySelector('form');
  const cancel=form.querySelector('[type="button"]');
  const submit=form.querySelector('[type="submit"]');
  const status=form.querySelector('[role="status"]');
  form.querySelector('input,textarea')?.focus();
  const closeForm=()=>{
    formId=null;
    inlinePlacement.replaceChildren();
    editor.onEditing(false);
    if(trigger.isConnected)trigger.focus({preventScroll:true});
  };
  cancel.onclick=closeForm;
  form.onsubmit=async event=>{
    event.preventDefault();
    const values=new FormData(form);
    const edit={};
    if(priceField){
      const value=Math.round(Number(values.get(priceField))*100);
      if(value!==line[priceField])edit[priceField]=value;
    }
    if(line.weeks){
      const value=String(values.get('weeks')).trim().replace(/\s+/g,' ');
      if(value!==line.weeks)edit.weeks=value;
    }
    const notes=String(values.get('notes'));
    if(notes!==(line.notes||''))edit.notes=notes;
    if(!Object.keys(edit).length){closeForm();return}
    submit.disabled=cancel.disabled=true;
    status.textContent='Saving placement…';
    try{
      const error=await editor.save(line.id,edit);
      if(error){status.textContent=error;return}
      closeForm();
    }catch{status.textContent='Unable to save this placement.'}
    finally{submit.disabled=cancel.disabled=false}
  };
});

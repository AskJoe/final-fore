// Compare recurring offers. The calendar always measures the whole medium,
// even when the buyer narrows the cards or changes the local shortlist.
const highlights=[
 {key:'audience',field:'audience',high:true,label:'Largest audience',tone:'aud'},
 {key:'lowCPM',field:'cpm',high:false,label:'Lowest CPM',tone:'low'},
 {key:'highCPM',field:'cpm',high:true,label:'Highest CPM',tone:'high'},
 {key:'lowRate',field:'rate',high:false,label:'Lowest rate',tone:'low'},
 {key:'highRate',field:'rate',high:true,label:'Highest rate',tone:'high'}
];
const showMarks=new Set(['audience','lowCPM']);
const showExpanded=new Set();
const showIndex=$('#showIndex'),showBlocks=$('#showBlocks');
let showParts=[],showRange=null,showDay=0,showStart=null,showMedium=null,showDrag=null;
function resetShows(){
 showRange=null;showStart=null;showDay=0;
 showExpanded.clear();
 $('#showFilter').value='all';
}
function showMatches(r){
 const f=$('#showFilter').value;
 return f==='picks'?selected(r):f==='eligible'?offerStatus(r)==='Eligible':true;
}
const showTime=p=>p.rotation?'Flexible':range(p.start,p.end);
const displayStat=(r,field)=>field==='audience'?(r.audience>0?num(r.audience):'N/A'):r[field]>0?usd(r[field],field==='cpm'):'N/A';
function leaders(rows){
 const marks=new Map(rows.map(r=>[r,[]]));
 for(const metric of highlights){
  if(!showMarks.has(metric.key))continue;
  const value=r=>metric.field==='cpm'?Math.round(r.cpm):Math.round(r[metric.field]);
  const known=rows.filter(r=>Number.isFinite(r[metric.field])&&r[metric.field]>0);
  if(!known.length)continue;
  const edge=(metric.high?Math.max:Math.min)(...known.map(value));
  for(const r of known)if(value(r)===edge)marks.get(r).push(metric);
 }
 return marks;
}
function showCard(r,marks){
 const n=id(r),chosen=selected(r),name=esc(identity(r).replace(/\bCbs\b/g,'CBS').replace(/\bGma\b/g,'GMA').replace(/:$/,'')),slot=esc(windowOf(r));
 const cells=['audience','cpm','rate'].map(field=>{
  const wins=marks.filter(m=>m.field===field);
  const desc=wins.map(m=>m.label).join(' and ');
  const tone=wins.length>1?'tie':wins[0]?.tone||'';
  return '<span class="showValue"><span class="'+tone+'"'+(desc?' title="'+desc+'"':'')+'>'+
    (desc?'<span class="sr">'+desc+' </span>':'')+displayStat(r,field)+'</span></span>';
 }).join('');
 return '<div class="showLine'+(chosen?' chosen':'')+'" data-program="'+n+'">'+
  '<button type="button" class="chooseShow" data-choose="'+n+'" aria-pressed="'+chosen+'" aria-label="Pick '+name+' '+slot+'" title="'+(chosen?'Remove from picks':'Add to picks')+'">'+
  (chosen?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg>':'+')+'</button>'+
  '<button type="button" class="showDetails" data-details="'+n+'" title="'+name+' · '+slot+' · View details" aria-haspopup="dialog">'+
  '<span class="showName"><strong>'+name+'</strong><span class="showWhen">'+(!r.days.length?'Time window unavailable':r.rotation?'Flexible':range(r.start,r.end))+
  (displayTiming(r)?'<span>'+esc(displayTiming(r))+'</span>':'')+(flagged(r)?'<span class="onOrder">Order</span>':'')+
  (offerStatus(r)!=='Eligible'?'<span class="showStatus '+offerStatus(r)+'">'+esc(offerStatus(r))+'</span>':'')+'</span></span>'+cells+'</button></div>';
}
function showTile(part,group,span){
 const {cell,days}=group,rows=cell.opts.filter(showMatches),key=cell.key;
 const dayLabel=days.length===5?'Mon–Fri':days.map(i=>day[i]).join(', ');
 const stamp=showTime(part),open=showExpanded.has(key);
 const timeTitle=(days[0]<5&&days.length!==5?dayLabel+' · ':'')+stamp;
 if(!cell.opts.length)return '<div class="showTile vacant"><b>'+timeTitle+'</b><span>No offers</span></div>';
 const marks=leaders(rows);
 const sorted=measureRows(rows).sort((a,b)=>marks.get(b).length-marks.get(a).length||Number(flagged(b))-Number(flagged(a)));
 const limit=Math.max(span>1?8:4,sorted.filter(r=>marks.get(r).length).length);
 const shown=open?sorted:sorted.slice(0,limit);
 const title=dayLabel+' '+stamp;
 const metric=layerNames[layer]+' '+layerLabel(cell.value);
 const labelText=layer==='Audience'?'Est. audience':layerNames[layer];
 return '<section class="showTile" data-window="'+key+'" data-days="'+days.join('')+'" aria-label="'+title+'" style="'+cell.tint+'">'+
  '<div class="tileTitle"><b>'+timeTitle+'</b><span title="'+metric+' for all offers. '+esc(layerNotes[layer])+'"><span class="statName">'+labelText+' </span>'+layerLabel(cell.value)+'</span></div>'+
  (shown.length?'<div class="tileHeading"><span>Show</span><span>Audience</span><span>CPM</span><span>Rate</span></div>'+
   shown.map(r=>showCard(r,marks.get(r))).join(''):'<div class="noPrograms">'+($('#showFilter').value==='picks'?'No picks':'No eligible offers')+'</div>')+
  (rows.length>limit?'<button type="button" class="moreShows" data-expand="'+key+'" aria-expanded="'+open+'">'+(open?'Show fewer':'View all '+rows.length+' offers')+'</button>':'')+
  '</section>';
}
function showTimeline(){
 const [lo,hi]=showRange||[0,showParts.length-1];
 let html='<div class="showTimeline">';
 for(let i=lo;i<=hi;i++)html+='<div class="showPoint" data-band="'+i+'" style="grid-row:'+(i-lo+1)+'" aria-hidden="true"></div>';
 // Merge only identical contiguous lineups inside each day column.
 for(const [column,days] of [[0,1,2,3,4],[5],[6]].entries()){
  const signature=p=>days.map(d=>p.cells[d].opts.map(id).join(',')).join('|');
  for(let i=lo;i<=hi;){
   const part=showParts[i],key=signature(part);
   let j=i+1;
   while(j<=hi&&showParts[j-1].end===showParts[j].start&&!showParts[j].rotation&&signature(showParts[j])===key)j++;
   const groups=new Map();
   for(const d of days){
    const cell=part.cells[d],lineup=cell.opts.map(id).join(',');
    if(!groups.has(lineup))groups.set(lineup,{cell,days:[]});
    groups.get(lineup).days.push(d);
   }
   const period={...part,end:showParts[j-1].end};
   html+='<div class="showColumn" data-first="'+i+'" data-last="'+(j-1)+'" style="grid-column:'+(column+1)+';grid-row:'+(i-lo+1)+' / span '+(j-i)+'"><div class="showStack">'+
    Array.from(groups.values(),g=>showTile(period,g,j-i)).join('')+'</div></div>';
   i=j;
  }
 }
 return html+'</div>';
}
function indexMarkup(){
 const head='<span>CT</span>'+['M','T','W','T','F','S','S'].map((v,i)=>'<b class="'+(i>=5?'end':'')+'">'+v+'</b>').join('');
 return '<div class="indexLine indexDays">'+head+'</div>'+showParts.map((p,i)=>{
  const timeText=p.rotation?'Flex':time(p.start);
  return '<div class="indexLine" data-period-row="'+i+'"><span>'+timeText+'</span>'+p.cells.map(c=>{
   if(!c.opts.length)return '<span class="indexVoid"></span>';
   const n=checkedWindows(c.opts.filter(selected));
   const text=esc(c.name+' · '+layerNames[layer]+' '+layerLabel(c.value)+' · '+n+' picked');
   return '<button data-period-index="'+i+'" data-weekday="'+c.day+'" data-key="'+c.key+'" aria-label="'+text+'" title="'+text+'" style="'+c.tint+'">'+(n||'')+'</button>';
  }).join('')+'</div>';
 }).join('');
}
function setShowCursor(i,d){
 if(!showParts[i])return;
 showStart=showParts[i].start;showDay=d;
 for(const row of $$('#showIndex [data-period-row]'))row.classList.toggle('current',+row.dataset.periodRow===i);
 for(const tile of $$('#showBlocks .current'))tile.classList.remove('current');
 const slot=$$('#showBlocks [data-days*="'+d+'"]').find(el=>{
  const col=el.closest('.showColumn');
  return +col.dataset.first<=i&&+col.dataset.last>=i;
 });
 if(slot)slot.classList.add('current');
 return slot;
}
function jumpToBand(i,d){
 const band=$('#showBlocks [data-band="'+i+'"]');
 if(!band)return;
 revealBelowControls(setShowCursor(i,d)??band);
}
function drawShows(){
 if(showMedium!==med){showMedium=med;showStart=null;showRange=null;showExpanded.clear()}
 const inFocus=root.activeElement?.closest('[data-window]');
 const anchor=inFocus?.dataset.window;
 const control=root.activeElement?.dataset;
 const origin=control?.choose!=null?'[data-choose="'+control.choose+'"]':control?.expand?'[data-expand]':null;
 const oldHighlight=control?.highlight;
 showParts=segments(scope).filter(p=>!p.empty&&p.cells.some(c=>c.opts.length));
 const all=showParts.flatMap(p=>p.cells);
 for(const c of all){c.value=layerValue(c.opts);c.score=layerScore(c.opts)}
 const timed=all.filter(c=>c.duration&&c.opts.length);
 const peak=timed.reduce((best,c)=>!best||c.score>best.score?c:best,null);
 for(const c of all)c.tint=paint(Math.min(2.5,2.5*Math.pow(c.score/Math.max(1e-9,peak?.score||0),.75)));
 $('#showHeat').value=layer;
 $('#heatCaption').textContent=ascending()?'Higher':'Lower';
 $('#heatPeak').textContent=ascending()?'Lower':'Higher';
 $('#showOrder').setAttribute('aria-pressed',String(showKrista));
 $('#highlights').innerHTML='<b>Highlight</b>'+highlights.map(m=>'<button data-highlight="'+m.key+'" class="'+m.tone+'" aria-pressed="'+showMarks.has(m.key)+'">'+m.label+'</button>').join('')+
  '<button class="link" data-highlight="clear" '+(!showMarks.size?'disabled':'')+'>Clear</button>';
 const picked=scope.filter(selected).length;
 $('#showsSelected').textContent=picked+' of '+scope.length+' picked';
 $('#showHint').textContent=$('#showFilter').value==='all'?'Use + to pick a show. Click its name for details.':'Heat shows all offers. Highlights compare only the offers in your filter.';
 $('#fullDay').hidden=!showRange;
 showIndex.innerHTML=indexMarkup();
 $('#indexFoot').innerHTML=showRange?'<b>'+time(showParts[showRange[0]].start)+' to '+time(showParts[showRange[1]].end)+'</b><span>Click a block to jump.</span>':'Click a time to jump. Drag for a range.<br>Numbers show your picks.';
 renderRange(showRange);
 showBlocks.innerHTML=showTimeline();
 const prior=anchor&&$('#showBlocks [data-window="'+anchor+'"]');
 if(showStart===null){
  if(showParts.length)setShowCursor(Math.max(0,showParts.findIndex(p=>p.start===peak?.start)),peak?.day||0);
 }else if(prior){
  setShowCursor(Math.max(0,showParts.findIndex(p=>p.start===showStart)),showDay);
  if(origin)prior.querySelector(origin)?.focus({preventScroll:true});
 }else{
  if(showParts.length)setShowCursor(Math.max(0,showParts.findIndex(p=>p.start===showStart)),showDay);
 }
 if(oldHighlight)$('#highlights [data-highlight="'+oldHighlight+'"]')?.focus({preventScroll:true});
}
function renderRange(interval){
 for(const row of $$('#showIndex [data-period-row]')){
  const i=+row.dataset.periodRow;
  row.classList.toggle('inRange',!!interval&&i>=interval[0]&&i<=interval[1]);
  row.classList.toggle('outside',!!interval&&(i<interval[0]||i>interval[1]));
 }
}
function selectTime(i,d){
 if(showRange&&(i<showRange[0]||i>showRange[1])){showRange=null;drawShows()}
 jumpToBand(i,d);
}
showIndex.onpointerdown=e=>{
 const b=e.target.closest('[data-period-index]');
 if(!b||e.button!==0)return;
 const i=+b.dataset.periodIndex;
 showDrag={from:i,to:i,day:+b.dataset.weekday};
};
showIndex.onpointerover=e=>{
 if(!showDrag)return;
 const row=e.target.closest('[data-period-row]');
 if(!row)return;
 const index=+row.dataset.periodRow;
 if(showParts[index].rotation||showParts[showDrag.from].rotation)return;
 showDrag.to=index;
 renderRange([Math.min(index,showDrag.from),Math.max(index,showDrag.from)]);
};
window.addEventListener('pointerup',()=>{
 if(!showDrag)return;
 const {from,to,day:d}=showDrag;showDrag=null;
 if(from===to){renderRange(showRange);return}
 showRange=[Math.min(from,to),Math.max(from,to)];
 drawShows();jumpToBand(showRange[0],d);
},{signal});
window.addEventListener('pointercancel',()=>{showDrag=null;renderRange(showRange)},{signal});
showIndex.onclick=e=>{
 const b=e.target.closest('[data-period-index]');
 if(!b)return;
 const i=+b.dataset.periodIndex,d=+b.dataset.weekday;
 selectTime(i,d);
 $('#showIndex [data-key="'+b.dataset.key+'"]')?.focus({preventScroll:true});
};
$('#fullDay').onclick=()=>{
 const i=showRange[0];showRange=null;drawShows();jumpToBand(i,showDay);
};
$('#highlights').onclick=e=>{
 const m=e.target.closest('[data-highlight]')?.dataset.highlight;
 if(!m)return;
 if(m==='clear')showMarks.clear();
 else if(showMarks.has(m))showMarks.delete(m);
 else showMarks.add(m);
 drawShows();
};
$('#showHeat').onchange=e=>chooseLayer(e.target.value);
$('#showOrder').onclick=()=>{showKrista=!showKrista;drawShows()};
$('#showFilter').onchange=drawShows;
showBlocks.onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const {expand,choose,details}=b.dataset;
 if(expand){
  if(showExpanded.has(expand))showExpanded.delete(expand);
  else showExpanded.add(expand);
  drawShows();
 }else if(details!=null)detail(offers[+details]);
 else if(choose!=null){
  const r=offers[+choose],add=!selected(r);
  saveChange(()=>toggle([r],add),identity(r)+(add?' picked':' removed'));
 }
};
function traceShow(n){
 const r=offers[n];
 for(const b of $$('#showIndex .trace,#showBlocks .trace'))b.classList.remove('trace');
 if(!r)return;
 for(const b of $$('#showBlocks [data-program="'+n+'"]'))b.classList.add('trace');
 for(const b of $$('#showIndex [data-period-index]')){
  if(showParts[+b.dataset.periodIndex].cells[+b.dataset.weekday].opts.includes(r))b.classList.add('trace');
 }
}
function trackShow(e){
 const line=e.target.closest('[data-program]');
 if(line&&line.contains(e.relatedTarget))return;
 traceShow(line?.dataset.program);
}
showBlocks.onmouseover=showBlocks.onfocusin=trackShow;
showBlocks.onmouseleave=()=>traceShow();
showBlocks.onfocusout=e=>{if(!showBlocks.contains(e.relatedTarget))traceShow()};

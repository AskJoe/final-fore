import {marketStorage,regionalRates,readOfferRates,offerTerms,storeOfferRate} from './regional-rates.js';
import {comparison,negotiationRows} from './negotiation.js';
export function mountHeatMap(root,data,editor){
const lifetime=new AbortController();
const {signal}=lifetime;
const ui=/*UI_ASSETS*/ null;
const marketText=String(data.market).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
root.innerHTML='<style>'+ui.style+'</style><div id="heat-map-surface">'+ui.template.replace(/\bAustin\b/g,()=>marketText)+'</div>';
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
$('#heat-map-surface').classList.toggle('saved-order-first',Boolean(editor.savedOnly||editor.orderOnly));
$('#heat-map-surface').classList.toggle('proposal-current',Boolean(editor.orderOnly));
$('#heat-map-surface').classList.toggle('proposal-draft',Boolean(editor.proposal));
$('#heat-map-surface').classList.toggle('proposal-research',Boolean(editor.researchOnly));
if(editor.researchOnly) $('.heat-map-identity h1').textContent=String(data.market)+' offers';
const offers=data.cards,ready=offers;
const market=data.market, hasOpenWeeks=Object.values(data.krista.picks).some(p=>p.pending);
const pendingSpots=r=>qty(r,'unplaced');
const orderCount=rows=>new Set(rows.map(r=>pick(r).row)).size;
const checkedWindows=rows=>new Set(rows.map(r=>pick(r)?'line:'+pick(r).row:r.id)).size;
if(hasOpenWeeks)$('#heat-map-surface').classList.add('tiered');
const displayTiming=r=>pick(r)?.timing||r.band||(r.tieredQuote&&r.quoteStart&&r.quoteEnd?short(r.quoteStart)+'–'+short(r.quoteEnd):'');
const bandLabel=r=>displayTiming(r)?'<small class="frequency">'+esc(displayTiming(r))+'</small>':'';
const estimated=(r,n)=>Math.round(n*r.audience);
const id=x=>offers.indexOf(x);
const day=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=x=>x==null?'N/A':Math.round(x).toLocaleString('en-US');
const usd=(c,p=false)=>c==null?'Unknown':(c/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:p||c%100?2:0,maximumFractionDigits:2});
const pct=(v,b)=>b?(v===b?'100':(100*v/b).toFixed(1).replace(/\.0$/,''))+'%':'0%';
const hours=n=>Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':'');
const time=t=>(Math.floor(t/60)%12||12)+(t%60?':'+String(t%60).padStart(2,'0'):'')+(t%1440>=720?' PM':' AM');
const range=(a,b)=>time(a).replace(Math.floor(a/720)===Math.floor(b/720)?/ [AP]M$/:/^$/,'')+'–'+time(b);
function windowOf(r){
 const days=scheduleDays(r);
 if(!days.length)return 'Time window unavailable';
 const label=days.join(',')==='0,1,2,3,4'?'Mon–Fri':days.length===7?'Daily':days.map(i=>day[i]).join(', ');
 if(r.days.length)return label+' '+range(r.start,r.end);
 const start=r.scheduleWindow.start;
 return label+(start==null?' · Time unavailable':' '+time(start)+' · End time unknown');
}
const titleCase=s=>s.toLowerCase().replace(/\b[a-z]/g,t=>t.toUpperCase()).replace(/\b(nbc|abc|gma|kvue|kxan)\b/gi,t=>t.toUpperCase());
function label(r){
 if(r.medium==='Radio')return r.genre||'Radio';
 return titleCase(r.program.replace(/^(KXAN|KVUE|KFOR|KOCO) +/,'').replace(/\b(?:SUN(?:DAY)?|SAT(?:URDAY)?|M-F)\b/g,'')
  .replace(/\b(?:AT )?\d{1,4}(?:A|P)M?\b/g,'').replace(/\s*-\s*$/,'').replace(/\s+/g,' ').trim()).replace('Today Shw','Today Show').replace(/ At [0-9]+$/,'')||r.program;
}
function stationName(offer) {
 return pick(offer)?.station || offer.station;
}
function programName(offer) {
 if (offer.medium === 'Radio') {
  const published = offer.program.trim();
  return published && published !== offer.slot.trim() ? published : offer.genre || 'Radio';
 }
 const published = offer.program.trim();
 return published && published === published.toUpperCase()
  ? titleCase(published).replace(/\b(KFOR|KWTV|KOCO|KOKH|NWTV|KTBC|KBVO|KNVA|KEYE|KXAN|KVUE|CBS|NBC|ABC|PBS|FOX)\b/gi, name => name.toUpperCase())
  : published || offer.station;
}
const identity=r=>stationName(r)+' · '+programName(r);
// The saved order overlay is independent of browser-local picks and ratings.
let showKrista=true;
const pick=r=>data.krista.picks[r.id];
const flagged=r=>showKrista&&!!pick(r);
const pickName=r=>r.medium==='Radio'?r.station+' · '+r.genre:identity(r);
const weekdayBuy=r=>r.medium==='Radio'&&pick(r)?.original.spotsPerDay===1&&r.days.length===5;
const pace=r=>pick(r).timing?pick(r).spots+' spots · '+pick(r).timing:pick(r).spots+' spots · '+pick(r).weekly.join(' / ')+' by week';
const pickHint=r=>market+' order · '+pickName(r)+' · '+windowOf(r)+' · '+pace(r);
const icons={
 filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
 x:'<path d="M5 5l14 14M19 5 5 19"/>'
};
const icon=(name,size=16)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+icons[name]+'</svg>';
for(const i of $$('i[data-icon]'))i.outerHTML=icon(i.dataset.icon);
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6 15.3 8l7.2 1.1-5.2 5.1 1.3 7.2-6.6-3.3-6.6 3.3 1.3-7.2L1.5 9.1 8.7 8z"/></svg>';
// Calendar keys are Central calendar dates, with UTC arithmetic to avoid DST drift.
const dateAt=n=>new Date(Date.parse(data.campaign.start)+86400000*n).toISOString().slice(0,10);
const countDays=(Date.parse(data.campaign.end)-Date.parse(data.campaign.start))/86400000+1;
const short=iso=>Number(iso.slice(5,7))+'/'+Number(iso.slice(8));
const weeks=Array.from({length:Math.ceil(countDays/7)},(_,i)=>day.map((_,j)=>i*7+j<countDays?dateAt(i*7+j):null));
const weekLabel=i=>'W'+(i+1)+' · '+short(weeks[i][0])+'–'+short(weeks[i].filter(Boolean).at(-1));
const baseWeeks=weeks.map((w,i)=>Object.values(data.krista.picks).some(p=>!p.pending&&w[0]>=p.start&&w[0]<=p.end)?i:-1).filter(i=>i>=0);
const flightLabel=short(weeks[0][0])+'–'+short(weeks.at(-1).filter(Boolean).at(-1))+' · '+data.year;
const draft=r=>state.dates[r.id]||{};
const qty=(r,date)=>draft(r)[date]||0;
const floatingKey=i=>'week:'+i;
const floating=(r,i)=>qty(r,floatingKey(i));
const countWeek=(r,i)=>floating(r,i)+sum(weeks[i],dt=>qty(r,dt));
const lineSpots=r=>sum(Object.values(draft(r)),n=>n);
const flightRows=()=>offers.filter(r=>inScope(r)&&lineSpots(r));
const scheduleTiers=groupScheduleTiers(offers);
const schedulePrice=(offer,assignments=draft(offer))=>priceSchedule(offer,assignments,weeks,scheduleTiers,Boolean(pick(offer)));
const scheduledAmount=(amount,unpriced)=>unpriced?(amount?usd(amount,true)+' + TBD':'TBD'):usd(amount,true);
let view='map',weekIndex=null;
const onFlight=()=>view==='campaign';
const weeklyK=(r,i)=>pick(r)?.weekly[(Date.parse(weeks[i][0])-Date.parse(pick(r)?.start))/604800000]||0;
function savedSpotDates(){
 const dates={};
 for(const r of offers.filter(pick)){
  dates[r.id]={};
  const saved=pick(r).assignments;
  if(saved){
   Object.assign(dates[r.id],saved.dated);
   for(const [index,week] of weeks.entries()){
    const count=saved.weekly[week[0]];
    if(count)dates[r.id][floatingKey(index)]=count;
   }
   if(saved.pending)dates[r.id].unplaced=saved.pending;
   continue;
  }
  if(pick(r).pending){dates[r.id].unplaced=pick(r).spots;continue}
  weeks.forEach((w,i)=>{
   const n=weeklyK(r,i);
   if(!n)return;
   if(weekdayBuy(r))for(const j of r.days)dates[r.id][w[j]]=1;
   else if(r.days.length===1)dates[r.id][w[r.days[0]]]=n;
   else dates[r.id][floatingKey(i)]=n;
  });
 }
 return dates;
}
let byDay=false;
function programMatrix(lines){
 const peak=Math.max(1,...lines.flatMap(r=>weeks.map((w,i)=>countWeek(r,i)*heat(r))));
 const pricing=lines.map(r=>schedulePrice(r).lines);
 return '<div class="programScroll"><div class="programMatrix'+(lines.length?'':' emptySchedule')+'" role="group" aria-label="Weekly spot counts"><b>Week of</b>'+
 lines.map(r=>'<button class="colName" data-line="'+id(r)+'" title="'+esc(identity(r)+' · '+windowOf(r)+' · '+usd(r.rate))+'">'+
  '<strong>'+esc(stationName(r))+'</strong><small class="scheduleTitle">'+esc(programName(r))+'</small>'+
  '<small>'+esc(windowOf(r))+'</small>'+(hasOpenWeeks?'<small>'+usd(r.rate)+'</small>':'')+'</button>').join('')+
 '<b>Spots</b>'+(showKrista?'<b title="Original weekly spot totals">Order</b>':'')+
 ((lines.some(pendingSpots)||showKrista&&scope.some(r=>pick(r)?.pending))?
  '<b class="openWeeks">Week TBD</b>'+lines.map(r=>'<button class="slot openWeeks" data-line="'+id(r)+'" title="Assign weeks for '+esc(identity(r))+'">'+(pendingSpots(r)||'·')+'</button>').join('')+
  '<b class="openWeeks">'+sum(lines,pendingSpots)+'</b>'+(showKrista?'<b class="compareK">'+sum(scope,r=>pick(r)?.pending?pick(r).spots:0)+'</b>':''):'')+
 weeks.map((w,i)=>{
  const counts=lines.map(r=>countWeek(r,i));
  return '<button class="weekKey '+(baseWeeks.includes(i)?'base':'')+'" data-week="'+i+'"><strong>W'+(i+1)+'</strong> '+short(w[0])+'</button>'+
  lines.map((r,j)=>{
   const n=counts[j],kn=weeklyK(r,i);
   const amount=sum(pricing[j],group=>(group.tier?.rate??0)*group.weekly[i]);
   const unpriced=sum(pricing[j],group=>group.tier?.rate==null?group.weekly[i]:0);
   return '<button data-line="'+id(r)+'" data-period="'+i+'" class="slot '+(n?'booked':'')+(showKrista&&kn?' outlined':'')+'" title="'+esc(identity(r)+' · '+weekLabel(i)+' · '+n+' spots this week · '+scheduledAmount(amount,unpriced)+(showKrista?' · Original '+kn:''))+'" style="'+paint(n*heat(r)*2/peak)+'">'+(n?n+'<span class="wkUnit">/wk</span>':'')+'</button>'
  }).join('')+'<button class="weekTotal" data-week="'+i+'">'+sum(counts,n=>n)+'</button>'+(showKrista?'<b class="compareK">'+(sum(scope,r=>weeklyK(r,i))||'·')+'</b>':'')
 }).join('')+'</div></div>';
}

function setView(v,w=null){
 closeColumnFilter();
 digitalMode=false;
 if(v!=='shows')previewMode='heat';
 if(v==='shows'&&view==='map'&&focus){
  const slot=cellData.find(c=>c.key===focus);
  if(slot){showMedium=med;showRange=null;showStart=slot.start;showDay=slot.day}
 }
 view=v;weekIndex=w;focus=null;$('#list').scrollTop=0;$('#grid').scrollTop=0;draw();
}
$('#flightName').textContent='Campaign · '+weeks.length+' weeks';
$('#views').onclick=e=>{
 const nextView=e.target.closest('[data-view]')?.dataset.view;
 if(!nextView||regional&&!regional.close())return;
 if(nextView==='order'){
  if(view==='shows')view='map';
  previewMode='order';
  draw();
 }else setView(nextView);
 if(nextView!=='shows'&&getComputedStyle($('#paneDivider')).display==='none'){
  revealBelowControls($('#previewPane'));
 }else window.scrollTo({top:0,behavior:'instant'});
};
function revealBelowControls(target){
 const controls=$('.heat-map-header');
 const inset=parseFloat(getComputedStyle(controls).top)+controls.getBoundingClientRect().height+8;
 window.scrollBy({top:target.getBoundingClientRect().top-inset,behavior:'instant'});
}
$('#returnWeeks').onclick=()=>setView('campaign');
$('#weekSelect').innerHTML=weeks.map((w,i)=>'<option value="'+i+'">'+weekLabel(i)+'</option>').join('');
$('#weekSelect').onchange=e=>setView('campaign',+e.target.value);
$('#screen').onchange=()=>{resetView();draw()};
function calendar(){
 const lines=flightRows().sort((a,b)=>(pick(a)?.row??99)-(pick(b)?.row??99)),refs=scope.filter(flagged);
 const counts=weeks.map((w,i)=>w.map((date,j)=>{
  const rows=lines.filter(r=>qty(r,date));
  const n=sum(rows,r=>qty(r,date)),score=sum(rows,r=>qty(r,date)*heat(r));
  return {date,n,score,rows,i,j};
 }));
 const peak=Math.max(2,...counts.flat().map(c=>c.score));
 const totals=weeks.map((w,i)=>sum(lines,r=>countWeek(r,i)));
 const prices=lines.map(r=>schedulePrice(r));
 const cost=scheduledAmount(sum(prices,p=>p.amount),sum(prices,p=>p.unpriced));
 const impressions=sum(prices,p=>p.impressions),waiting=sum(lines,pendingSpots);
 const warnings=lines.filter(r=>r.status!=='Eligible');
 const metrics=[[hasOpenWeeks?'Dated weeks':'Active weeks',totals.filter(Boolean).length+' <small>of '+weeks.length+'</small>'],['Spots',num(sum(totals,n=>n)+waiting)],['Est. impressions',num(impressions)+(lines.some(r=>!r.audience)?'<small> known only</small>':'')],['Broadcast cost',cost]];
 $('#metrics').innerHTML=metrics.map(([label,value])=>'<div class="metric"><span>'+label+'</span><b>'+value+'</b></div>').join('');
 $('#campaign').innerHTML='<div class="bar calendarHead"><div class="switch"><button data-mode="program" aria-pressed="'+!byDay+'">By program</button><button data-mode="day" aria-pressed="'+byDay+'">By day</button></div><button id="manage" class="link">Scheduled lines ('+lines.length+')</button></div>'+
 (!byDay?programMatrix(lines):'<div class="weekMatrix '+(showKrista?'withK':'')+'"><b>Week of</b>'+day.map(d=>'<b>'+d+'</b>').join('')+'<b title="Weekly spots without assigned weekdays">Not scheduled</b><b>Spots</b>'+(showKrista?'<b title="Order spots per week">Order</b>':'')+
 counts.map((w,i)=>{
  const kn=sum(refs,r=>weeklyK(r,i));
  return '<button class="weekKey '+(baseWeeks.includes(i)?'base':'')+'" data-week="'+i+'" title="Open '+weekLabel(i)+'"><strong>W'+(i+1)+'</strong> '+short(w[0].date)+'</button>'+
  w.map(c=>{
   if(!c.date)return '<span aria-hidden="true"></span>';
   const desc=day[c.j]+' '+short(c.date)+' · '+c.n+' spots'+c.rows.map(r=>' · '+identity(r)+' × '+qty(r,c.date)).join('');
   return '<button class="slot '+(c.n?'booked':'')+'" data-viewday="'+c.j+'" data-week="'+i+'" style="'+paint(c.score*2/peak)+'" title="'+esc(desc)+'" aria-label="'+esc(desc)+'"><small>'+Number(c.date.slice(8))+'</small><b>'+(c.n||'')+'</b></button>'
  }).join('')+'<button class="openSpots" data-openweek="'+i+'">'+(sum(lines,r=>floating(r,i))||'·')+'</button><button class="weekTotal" data-week="'+i+'">'+totals[i]+'</button>'+(showKrista?'<b class="compareK">'+(kn||'·')+'</b>':'');
 }).join('')+'</div>');
 const pm=$('.programMatrix');
 if(pm){
  const columns=lines.length
   ? [hasOpenWeeks?'65px':'83px','repeat('+lines.length+', minmax(124px,1fr))',hasOpenWeeks?'34px':'46px']
   : ['minmax(88px,1fr)','minmax(50px,1fr)'];
  if(showKrista)columns.push(lines.length?'42px':'minmax(50px,1fr)');
  pm.style.gridTemplateColumns=columns.join(' ');
 }
 $('#manage').onclick=()=>manageLines(lines);
 $('#readout').innerHTML=waiting?'<strong>'+waiting+' spots need weeks</strong> · Included in totals. '+(byDay?'Choose Scheduled lines to assign weeks.':'Click a Week TBD count to assign dates.'):lines.length?(byDay?'<strong>Daily spots</strong> · Not scheduled spots count toward the week without a day assigned. Select a date to edit it.':'<strong>Spots per week</strong> · Click a count to edit or a week to see the hourly map. Empty weeks have no broadcast.')+(warnings.length?' '+warnings.length+' need review.':''):'<strong>No '+(med==='Both'?'broadcast':esc(med))+' spots scheduled.</strong> Choose Schedule spots on an offer.';
 $('#source').innerHTML=hasOpenWeeks?'<span>Pink marks dated order weeks. Not scheduled spots still count toward their week.</span><span>Local draft · '+med+'</span>':'<span>Pink marks the original broadcast weeks.'+(showKrista?' Order shows the original weekly totals.':'')+'</span><span>Local draft · '+med+'</span>';
}
$('#campaign').onclick=e=>{
 if(e.target.dataset.openweek!=null){manageLines(flightRows().filter(r=>floating(r,+e.target.dataset.openweek)));return}
 const m=e.target.closest('[data-mode]');if(m){byDay=m.dataset.mode==='day';calendar();return}
 const l=e.target.closest('[data-line]');if(l){editFlight(offers[+l.dataset.line],{period:l.dataset.period==null?null:+l.dataset.period});return}
 const b=e.target.closest('[data-week]');if(!b)return;
 const i=Number(b.dataset.week);
 if(b.dataset.viewday==null)setView('campaign',i);
 else dayList(i,+b.dataset.viewday);
};
function manageLines(rows){
 modal('Scheduled lines · '+med,rows.length?'<p>Choose a program to edit its dates. Research filters do not remove scheduled spots.</p><table><tr><th>Program</th><th>Weekly spots</th><th>Spots</th><th>Cost</th></tr>'+rows.map(r=>{
  const {amount,unpriced}=schedulePrice(r);
  return '<tr><td><button class="link" data-edit="'+id(r)+'">'+esc(identity(r))+'</button><small>'+windowOf(r)+' · '+esc(r.status)+'</small></td><td>'+(pendingSpots(r)?pendingSpots(r)+' need weeks · ':'')+weeks.map((w,i)=>countWeek(r,i)).join(' / ')+'</td><td>'+lineSpots(r)+'</td><td>'+scheduledAmount(amount,unpriced)+'</td></tr>';
 }).join('')+'</table>':'<p>Choose Schedule spots on an offer or click a calendar date.</p>',[['Close',close]]);
 for(const el of $$('[data-edit]'))el.onclick=()=>editFlight(offers[+el.dataset.edit]);
}
function dayList(i,j){
 const date=weeks[i][j],all=scope.filter(r=>scheduleDays(r).includes(j)&&r.status!=='Excluded'&&(qty(r,date)||active.includes(r))).sort((a,b)=>qty(b,date)-qty(a,date)||a.start-b.start||b.audience-a.audience);
 modal(day[j]+' '+short(date)+' · Week '+(i+1),'<p>Scheduled lines first, then checked offers that air on this weekday. Choose one to review the date and quantity.</p>'+
 (all.length?'<table><tr><th>Program</th><th>Time</th><th>Rate</th><th>Spots</th><th></th></tr>'+all.map(r=>'<tr><td>'+esc(identity(r))+'<small>'+esc(r.status)+'</small></td><td>'+windowOf(r)+'</td><td>'+usd(r.rate)+'</td><td>'+qty(r,date)+'</td><td><button class="link" data-daily="'+id(r)+'">'+(qty(r,date)?'Edit':'+ Add')+'</button></td></tr>').join('')+'</table>':'<p>No checked, schedulable programs. Check your filters or select a different day.</p>'),[['Back',close],['See week',()=>{close();setView('campaign',i)},true]]);
 for(const b of $$('[data-daily]'))b.onclick=()=>editFlight(offers[+b.dataset.daily],{preferred:date});
}
function editFlight(r,{preferred,period=null,session=new Map()}={}){
 if(r.fixed){
  modal('Saved placement','<p>Use Edit order above the heat map to change this placement.</p>',[['Close',close]]);
  return;
 }

 if(r.fixed||r.status==='Excluded')return detail(r);
 const reference=pick(r);
 const quoteCanSave=!reference&&Boolean(r.quoteStart&&r.quoteEnd&&r.rate!=null);
 const constrained=quoteCanSave&&r.tieredQuote!==false;
 const start=reference?.original.start|| (constrained?r.quoteStart:data.campaign.start);
 const end=reference?.original.end|| (constrained?r.quoteEnd:data.campaign.end);
 const current=session.get(r)??{...draft(r)};
 session.set(r,current);
 const scheduleChanges=()=>[...session].flatMap(([offer,assignments])=>{
  const dates=Object.fromEntries(Object.entries(assignments).filter(([,n])=>n>0));
  const previous=draft(offer);
  const keys=Object.keys(dates);
  const changed=keys.length!==Object.keys(previous).length||keys.some(date=>dates[date]!==previous[date]);
  return changed||offer===r&&keys.length&&!selected(offer)?[{offer,dates}]:[];
 });
 if(preferred&&preferred>=start&&preferred<=end&&scheduleDays(r).includes(weeks.find(w=>w.includes(preferred))?.indexOf(preferred))&&!current[preferred]){
  current[preferred]=1;
  const k=floatingKey(weeks.findIndex(w=>w.includes(preferred)));
  if(current[k])current[k]--;else if(current.unplaced)current.unplaced--;
 }
 const runDays=scheduleDays(r);
 const showOpen=runDays.length>0;
 const available=w=>w.filter((date,j)=>date&&date>=start&&date<=end&&runDays.includes(j));
 const options=weeks.map((w,i)=>'<option value="'+i+'">'+weekLabel(i)+'</option>').join('');
 const alternatives=reference?[r]:offers.filter(offer=>offer===r||(offer.station===r.station&&offer.medium===r.medium&&
  (r.medium==='Radio'||offer.program===r.program)&&!pick(offer)&&!offer.fixed&&offer.status!=='Excluded'&&offer.days.length));
 const quoteOptions=alternatives.map(offer=>'<option value="'+id(offer)+'" '+(offer===r?'selected':'')+'>'+
  esc(windowOf(offer)+' · '+usd(offer.rate,true)+' · '+(offer.flight||'Dates unconfirmed'))+'</option>').join('');
 const cells=weeks.map((w,i)=>'<strong class="'+(i===period?'target ':'')+((hasOpenWeeks?weeklyK(r,i)>0:baseWeeks.includes(i))?'base':'')+'">'+weekLabel(i)+'</strong>'+w.map((date,j)=>{
  if(!available(w).includes(date))return '<span class="na">·</span>';
  const label=day[j]+' '+short(date)+' spots';
  const tier=scheduleTier(r,date,j,scheduleTiers,Boolean(reference));
  const rate=tier?usd(tier.rate,true):'Rate TBD';
  return '<label class="scheduledDate"><input type="number" min="0" step="1" placeholder="0" data-date="'+date+'" title="'+label+' · '+rate+' per spot" aria-label="'+label+'" class="'+(date===preferred?'target':'')+'">'+
   (tier?.rate===r.rate?'':'<small class="dateRate">'+rate+'</small>')+'</label>';
 }).join('')+(showOpen&&available(w).length?'<input type="number" min="0" step="1" placeholder="0" data-date="'+floatingKey(i)+'" aria-label="Not scheduled spots for week '+(i+1)+'">':'<span class="na">·</span>')+'<b id="sum'+i+'"></b>'+(reference?'<small class="compareK">'+(weeklyK(r,i)||'·')+'</small>':'')).join('');
 modal('Schedule · '+identity(r),'<p>'+esc(windowOf(r))+(weekdayBuy(r)?' · <b>1 each weekday · 5 per week</b>':'')+' · '+usd(r.rate,true)+' per spot · Submitted flight '+esc(r.flight||'Dates unconfirmed')+'</p>'+
 (alternatives.length>1?'<label class="scheduleQuote">Station quote <select id="scheduleQuote">'+quoteOptions+'</select></label>':'')+
 (editor.proposal?'<p class="note">Proposed placement</p>':r.status==='Eligible'?'':'<p class="note">Research draft only · '+esc(r.status)+' · '+esc(r.why.join('. '))+'</p>')+
 (reference?.pending?'<div class="pendingEdit"><label>Week TBD <input type="number" min="0" step="1" data-date="unplaced" placeholder="0"></label><span>Order · '+reference.timing+'<br>Adding spots to weeks draws from this count first.</span></div>':'')+
 '<div class="applyLine"><label>Spots / week<input type="number" min="0" step="1" id="pace" value="'+(reference?.weekly.find(Boolean)||1)+'"></label><label>From<select id="fromW">'+options+'</select></label><label>Through<select id="toW">'+options+'</select></label><label>Repeat<select id="skip"><option value="1">Weekly</option><option value="2">Every other week</option></select></label><button class="secondary" id="fill">Fill weeks</button></div>'+
 '<div class="bar"><small>Not scheduled spots count toward the weekly total. Enter a number under a day to assign them.</small><div class="inline">'+(reference?'<button class="link" id="matchK">Use order counts</button>':'')+'<button class="link" id="zero">Clear dates</button></div></div>'+
 '<div class="editMatrix '+(reference?'withK':'')+'"><b>Week</b>'+day.map(d=>'<b>'+d+'</b>').join('')+'<b title="Spots without a specified weekday">Not scheduled</b><b>Total</b>'+(reference?'<b title="Order spots per week">Order</b>':'')+cells+'</div>'+
 '<div id="estimate"></div><p id="timing"></p><p id="scheduleSaveStatus" role="status"></p>'+
 (reference||quoteCanSave?'<small>'+ (editor.proposal?'Saving updates the proposed order.':'Saving updates the market order.')+'</small>':'<small>The database is missing a verified rate or flight for this quote. You can preview the schedule here.</small>'),
 [['Cancel',close],[reference?'Save schedule':quoteCanSave?'Add to order':'Preview schedule',commit,true]]);
 const fields=$$('[data-date]'),save=$('#actions .primary');
 let validSchedule=true,saving=false;
 $('#toW').value=String(baseWeeks.at(-1)??(weeks.length-1));
 if(reference?.pending){
  for(const select of [$('#fromW'),$('#toW')]){
   select.insertBefore(new Option('Choose week',''),select.firstChild);
   select.value='';
  }
 }else if(reference&&hasOpenWeeks){
  $('#fromW').value=String(weeks.findIndex((w,i)=>weeklyK(r,i)));
  $('#toW').value=String(weeks.findLastIndex((w,i)=>weeklyK(r,i)));
 }
 if(preferred||weekIndex!=null||period!=null){
  const idx=preferred?weeks.findIndex(w=>w.includes(preferred)):(period??weekIndex);
  $('#fromW').value=$('#toW').value=String(idx);
 }
 function calculate(){
  const valid=fields.every(f=>f.validity.valid&&(f.value===''||Number.isSafeInteger(f.valueAsNumber)));
  const totals=weeks.map((w,i)=>{
   const n=sum(w,d=>current[d]||0)+(current[floatingKey(i)]||0);
   const out=$('#sum'+i);out.textContent=n;
   return n;
  });
  const n=sum(totals,v=>v)+(current.unplaced||0);
  const price=schedulePrice(r,current);
  const changes=new Map(scheduleChanges().map(({offer,dates})=>[offer,dates]));
  const prices=offers.filter(offer=>inScope(offer)&&(selected(offer)||changes.has(offer)))
   .map(offer=>schedulePrice(offer,changes.get(offer)??draft(offer)));
  const cost=scheduledAmount(price.amount,price.unpriced);
  const draftCost=scheduledAmount(sum(prices,p=>p.amount),sum(prices,p=>p.unpriced));
  validSchedule=valid&&Number.isSafeInteger(n)&&Number.isSafeInteger(price.amount);
  save.disabled=saving||!validSchedule||quoteCanSave&&(!n||price.unpriced>0)||!reference&&!selected(r)&&!changes.size;
  const activeWeeks=totals.filter(Boolean).length;
  $('#estimate').innerHTML='<b>'+num(n)+' '+(n===1?'spot':'spots')+' · '+activeWeeks+' '+(activeWeeks===1?'week':'weeks')+(current.unplaced?' assigned · '+current.unplaced+' TBD':'')+'</b><span>'+num(price.impressions)+' est. impressions</span><b>'+cost+' line</b><span>'+draftCost+' '+(med==='Both'?'broadcast':med)+' draft</span>';
  const notes=[];
  if(!valid||!Number.isSafeInteger(n)||!Number.isSafeInteger(price.amount))notes.push('Enter whole, nonnegative spot counts within range.');
  if(!hasOpenWeeks&&totals.some((v,i)=>v>0&&!baseWeeks.includes(i)))notes.push('Extends beyond the original broadcast weeks.');
  if(current.unplaced)notes.push(current.unplaced+' spots still need a week.');
  if(reference?.pending&&n!==reference.spots)notes.push('Draft quantity changed from '+reference.spots+' to '+n+' spots.');
  if(price.unpriced)notes.push(num(price.unpriced)+(price.unpriced===1?' spot needs':' spots need')+' a confirmed rate.');
  if(!r.audience)notes.push('No usable audience estimate.');
  $('#timing').textContent=notes.join(' ')||'Confirm inventory and rate validity before buying.';
 }
 const quoteSelect=$('#scheduleQuote');
 if(quoteSelect)quoteSelect.onchange=()=>{
  if(!validSchedule){quoteSelect.value=String(id(r));return}
  const next=offers[Number(quoteSelect.value)];
  close();editFlight(next,{session});
 };
 function refresh(){
  for(const el of fields)el.value=current[el.dataset.date]||'';
  calculate();
 }
 function fill(i,n){
  const open=available(weeks[i]);
  open.forEach(d=>current[d]=0);current[floatingKey(i)]=0;
  if(open.length===1)current[open[0]]=n;
  else if(open.length>1)current[floatingKey(i)]=n;
 }
 $('#fill').onclick=()=>{
  const a=+$('#fromW').value,b=+$('#toW').value,amount=$('#pace');
  if(!$('#fromW').value||!$('#toW').value||a>b||!amount.value||!amount.validity.valid||!Number.isSafeInteger(amount.valueAsNumber)){ $('#timing').textContent='Check your week range and spots per week.';return }
  const before=sum(Object.values(current),x=>x);
  for(let i=a;i<=b;i++)fill(i,(i-a)%Number($('#skip').value)===0?amount.valueAsNumber:0);
  if(current.unplaced)current.unplaced=Math.max(0,current.unplaced-Math.max(0,sum(Object.values(current),x=>x)-before));
  refresh();
 };
 $('#zero').onclick=()=>{
  const count=sum(Object.values(current),x=>x);
  weeks.forEach((w,i)=>fill(i,0));delete current.unplaced;
  if(reference?.pending)current.unplaced=count;
  refresh();
 };
 if(reference)$('#matchK').onclick=()=>{weeks.forEach((w,i)=>fill(i,0));delete current.unplaced;Object.assign(current,savedSpotDates()[r.id]);refresh()};
 for(const f of fields)f.oninput=()=>{
  const d=f.dataset.date,n=f.valueAsNumber||0,delta=n-(current[d]||0);
  const k=floatingKey(weeks.findIndex(w=>w.includes(d)));
  const used=Math.max(0,Math.min(current[k]||0,delta));
  if(current[k]&&delta>0){
   current[k]=Math.max(0,current[k]-delta);
   fields.find(el=>el.dataset.date===k).value=current[k]||'';
  }
  if(d!=='unplaced'&&delta>used&&current.unplaced){
   current.unplaced=Math.max(0,current.unplaced-delta+used);
   fields.find(el=>el.dataset.date==='unplaced').value=current.unplaced||'';
  }
  current[d]=n;calculate();
 };
 async function commit(){
  if(reference||quoteCanSave){
   if(saving||save.disabled)return;
   saving=true;
   modalBusy(true);
   editor.onEditing(true);
   const status=$('#scheduleSaveStatus');
   status.textContent='Saving schedule…';
   const dated={},weekly={};
   for(const [key,count] of Object.entries(current)){
    if(count<=0||key==='unplaced')continue;
    if(key.startsWith('week:'))weekly[weeks[Number(key.slice(5))][0]]=count;
    else dated[key]=count;
   }
   const spots={dated,weekly,pending:current.unplaced||undefined};
   const change=reference?{kind:'schedule',lineId:reference.original.id,spots}:
    {kind:'add',media:r.medium,rowId:r.record.slice(r.medium.length+1),start:r.quoteStart,end:r.quoteEnd,rate:r.rate,spots};
   const error=await editor.saveBroadcast(change);
   editor.onEditing(false);
   modalBusy(false);
   saving=false;
   if(error){status.textContent=error;calculate();return}
   close();
   return;
  }
  close();
  saveChange(()=>{
   for(const {offer,dates} of scheduleChanges()){
    if(Object.keys(dates).length){
     state.dates[offer.id]=dates;
     toggle([offer],true);
    }else delete state.dates[offer.id];
   }
  },'Schedule updated');
 }
 refresh();
 if(preferred)fields.find(f=>f.dataset.date===preferred)?.focus();
}
const originalDates=savedSpotDates();
const mediaModes=['TV','Radio','Both'];
const fresh=()=>({on:offers.filter(pick).map(id),digitalOn:data.digital.map(line=>line.id),dates:structuredClone(originalDates),ratings:{},negotiations:editor.proposal?Object.fromEntries(offers.flatMap(r=>{const line=pick(r)?.original.id;const terms=line&&Object.hasOwn(editor.negotiations??{},line)?editor.negotiations[line]:null;return terms?[[r.id,{proposed:terms.target,active:terms.active}]]:[]})):{},filters:{TV:{},Radio:{},Both:{}}});
function placementFilters(saved){
 if(!Array.isArray(saved))return saved??{};
 const [audience,cpm]=saved;
 return {...(audience?{audience:{min:audience}}:{}),...(cpm?{cpm:{max:cpm}}:{})};
}
const positiveRate=value=>Number.isSafeInteger(value)&&value>0?value:null;
function savedNegotiations(terms){
 return Object.fromEntries(Object.entries(terms??{}).map(([key,value])=>[key,{
  proposed:value?.pending===false?null:positiveRate(value?.proposed),
 }]));
}
let state=fresh(),med='Both',layer='Audience',sortKey='audience',direction=-1,focus=null,cellData=[],listed=[],scope=[],active=[],summary={},persist=false;
const storageKey=marketStorage(data.marketId,data.source,data.krista.revision)+(editor.researchOnly?'-proposal-research':editor.orderOnly?'-proposal-current':'');
try{
 const old=editor.savedOnly||editor.orderOnly?null:JSON.parse(localStorage.getItem(storageKey));
 if(old?.state?.dates&&Array.isArray(old.state.on)&&old.state.on.every(n=>ready.includes(offers[n]))&&
   Object.values(old.state.ratings).every(v=>[1,2,3].includes(v))){
  state={...old.state,digitalOn:Array.isArray(old.state.digitalOn)
   ? data.digital.filter(line=>old.state.digitalOn.includes(line.id)).map(line=>line.id) : state.digitalOn,
   negotiations:savedNegotiations(old.state.negotiations),
   filters:Object.fromEntries(mediaModes.map(mode=>[mode,placementFilters(old.state.filters?.[mode])]))};
  med=mediaModes.includes(old.med)?old.med:'TV';
 }
 persist=true;
}catch{}
if(editor.regional&&!editor.savedOnly){
 const saved=readOfferRates(data.orderId);
 for(const r of offers){
  if(pick(r))continue;
  const terms=offerTerms(saved,r);
  if(terms)state.negotiations[r.id]={proposed:positiveRate(terms.proposed)};
 }
}
const negotiation=r=>state.negotiations[r.id];
const canNegotiate=r=>!editor.researchOnly&&!r.fixed&&r.status!=='Excluded';
const submittedRate=r=>r.quote??r.rate;
const proposedRate=r=>canNegotiate(r)?(negotiation(r)?negotiation(r).proposed:r.negotiation?.target??positiveRate(r.negotiationTarget)):null;
const offerStatus=r=>negotiation(r)?.active||proposedRate(r)!=null?'Negotiate':r.status;
function remember(){
 try{localStorage.setItem(storageKey,JSON.stringify({state,med}));persist=true}catch{persist=false}
}
function saveChange(fn,notice){
 fn();
 refreshOrderSelection();
 if(!editor.proposal)remember();
 draw();if(notice)$('#live').textContent=notice;
}
const inScope=r=>med==='Both'||r.medium===med;
const stars=r=>state.ratings[id(r)]||2;
const weight=r=>[0,.6,1,1.4][stars(r)];
const heat=(r,metric=layer)=>{
 const a=r.components.audience/50,e=r.components.efficiency/50;
 return metric==='Rate'?r.components.price/50:metric==='Audience'?a:metric==='CPM'?e:metric==='Quality'?weight(r):weight(r)*(a+e)/2;
};
const eligible=r=>{
 const status=$('#screen').value;
 if(status&&(status==='Scheduled'?!lineSpots(r):offerStatus(r)!==status))return false;
 const filters=state.filters[med];
 return inRange(r.audience,filters.audience)&&inRange(r.rate,filters.rate,100)&&
  inRange(r.cpm==null?null:Math.round(r.cpm),filters.cpm,100)&&inRange(stars(r),filters.stars);
};
function inRange(value,filter,scale=1){
 if(!filter?.min&&!filter?.max)return true;
 return value!=null&&(!filter.min||value>=Math.round(Number(filter.min)*scale))&&
  (!filter.max||value<=Math.round(Number(filter.max)*scale));
}
const selected=r=>state.on.includes(id(r));
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
const best=xs=>Math.max(0,...xs.map(x=>heat(x,'Blend')));
const gradient=[[0,[246,238,251]],[.42,[211,182,239]],[.67,[146,85,187]],[.87,[177,19,135]],[1,[229,26,102]],[1.27,[255,126,65]],[1.7,[255,205,64]],[4,[255,250,156]]];
function paint(v){
 const x=Math.min(4,Math.max(0,v));
 const i=Math.max(1,gradient.findIndex(t=>t[0]>=x)),[a,p]=gradient[i-1],[b,q]=gradient[i];
 const rgb=p.map((n,j)=>Math.round(n+(q[j]-n)*(x-a)/(b-a)));
 const lum=rgb.map(t=>t/255).reduce((s,t,j)=>s+[.2126,.7152,.0722][j]*(t<.04045?t/12.92:((t+.055)/1.055)**2.4),0);
 return '--heat:rgb('+rgb.join(',')+');--fg:'+(lum>.182?'#100817':'white');
}
// Split at every real program boundary, including five-minute tails.
// The same TV show or radio window is counted once per segment it spans.
function airCount(r,j,start){
 const origin=weekIndex*7+j-Number(start>=0&&r.start>start);
 return origin>=0?qty(r,dateAt(origin)):0;
}
function segments(allRows){
 const rows=allRows.filter(r=>!r.rotation);
 const rotations=allRows.filter(r=>r.rotation);
 // Keep one offer identity across midnight. The booking belongs to the starting date.
 const spill=rows.filter(r=>r.end>1440);
 const lo=spill.length?0:Math.min(...rows.map(x=>x.start)),hi=spill.length?1440:Math.max(...rows.map(x=>x.end));
 const edges=new Set(rows.flatMap(x=>x.end>1440?[0,x.end-1440,x.start,1440]:[x.start,x.end]));
 for(let t=60*Math.ceil(lo/60);t<hi;t+=60)edges.add(t);
 const bounds=[...edges].sort((a,b)=>a-b),parts=[];
 for(let i=0;i<bounds.length-1;i++){
  const start=bounds[i],end=bounds[i+1],pool=rows.filter(r=>(r.start<=start&&r.end>=end)||r.end>=1440+end);
  if(!pool.length&&parts.at(-1)?.empty){parts.at(-1).end=end;continue}
  const cells=day.map((d,j)=>{
   const opts=pool.filter(r=>r.days.includes(r.start>start?(j+6)%7:j)),on=opts.filter(r=>onFlight()?airCount(r,j,start)>0:mapRows().includes(r));
   return {key:j+'-'+start,day:j,start,end,opts,on,score:sum(on,r=>heat(r)*(onFlight()?airCount(r,j,start):1)),duration:end-start,name:d+' '+range(start,end)};
  });
  parts.push({start,end,cells,empty:!pool.length});
 }
 if(rotations.length)parts.push({rotation:true,start:-1,cells:day.map((d,j)=>{
  const opts=rotations.filter(r=>r.days.includes(j)),on=opts.filter(r=>onFlight()?qty(r,weeks[weekIndex][j])>0:mapRows().includes(r));
  return {key:j+'-ros',day:j,start:-1,opts,on,score:sum(on,r=>heat(r)),duration:0,name:d+' · Run of schedule, time unspecified'};
 })});
 return parts;
}
function summarize(cells){
 const windows=cells.filter(x=>x.opts.length);
 const minutes=sum(windows,x=>x.duration),covered=sum(windows,x=>x.on.length?x.duration:0);
 const overlap=sum(windows,x=>x.on.length>1?x.duration:0);
 const strength=sum(windows,x=>x.duration*best(x.on)),original=sum(windows,x=>x.duration*best(x.opts));
 const hot=sum(windows,x=>x.duration*Number(sum(x.on,r=>heat(r,'Blend'))>=1));
 return {minutes,covered,overlap,hot,retained:pct(strength,original)};
}
let checkedOnly=false;
const mapRows=()=>checkedOnly?active:scope;
const basis=r=>layer==='Audience'?r.audience:layer==='Rate'?r.rate:layer==='CPM'?r.cpm:layer==='Quality'?stars(r):heat(r);
const ascending=()=>layer==='Rate'||layer==='CPM';
function measureRows(rows){
 const sorted=rows.slice().sort((a,b)=>Number(basis(a)==null)-Number(basis(b)==null)||(ascending()?1:-1)*(basis(a)-basis(b))||b.audience-a.audience);
 return sorted;
}
// A station can also sell the same hour as part of a wider rotation.
// Use the most specific audience instead of adding both forecasts.
function stationRows(rows){
 const groups=new Map();
 for(const r of rows){
  const k=r.medium+'|'+r.station,prev=groups.get(k);
  if(!prev||r.audience>0&&(!prev.audience||r.end-r.start<prev.end-prev.start||
    (r.end-r.start===prev.end-prev.start&&r.audience>prev.audience)))groups.set(k,r);
 }
 return Array.from(groups.values());
}
const compactAudience=x=>x>=1000?+(x/1000).toFixed(1)+'k':num(x);
function layerValue(rows){
 if(!rows.length)return null;
 if(layer==='Audience')return !rows.some(r=>r.audience>0)?null:sum(stationRows(rows),r=>r.audience);
 if(ascending())return measureRows(rows).map(basis).find(x=>x>0)??null;
 return sum(rows,basis);
}
function layerScore(rows){
 const val=layerValue(rows);
 return val==null?0:ascending()?1/val:val;
}
function layerLabel(val,compact=false){
 if(val==null)return '–';
 if(layer==='Audience')return compact?compactAudience(val):num(val);
 if(ascending())return usd(val);
 return Number(val.toFixed(1))+(layer==='Quality'?' ★':' pts');
}
const layerNames={Audience:'Audience',CPM:'Lowest CPM',Rate:'Lowest rate',Quality:'Quality',Blend:'Blend'};
const layerNotes={
 Audience:hasOpenWeeks?'One estimate per station. Uses the narrowest measured window and the higher audience for tied windows. Audiences can overlap.':'Estimated audience per spot, counted once per station. People may overlap.',
 CPM:'Lowest known CPM per window. Warmer colors mean lower cost.',
 Rate:'Lowest available spot price per window, using negotiated rates when available.',
 Quality:'Total quality stars across programs in each window.',
 Blend:'Audience and CPM efficiency weighted by your stars. Overlapping programs add heat.'
};
const windowPicks=c=>c.opts.filter(r=>flagged(r)&&(!onFlight()||(weeklyK(r,weekIndex)>0&&(r.days.length===1||weekdayBuy(r)))));
// The weekly grid and offer bars share the all-offers colors for the chosen
// medium and measure.
let heatOn=true;
let bands=new Map();
let timeCoverage={total:0,covered:0};
function prepareBands(cells,color,peak){
 bands=new Map();
 timeCoverage={total:0,covered:0};
 for(const c of cells){
  c.checks=checkedOnly?c.on:c.opts.filter(selected);
  c.top=c.duration>0&&c.marketScore>0&&c.marketScore>=peak*.8;
  if(c.top){
   timeCoverage.total+=c.duration;
   if(c.checks.length)timeCoverage.covered+=c.duration;
  }
  c.tint=color(c.marketScore);
  for(const r of c.opts){
   if(!bands.has(r))bands.set(r,new Map());
   const byDay=bands.get(r);
   if(!byDay.has(c.day))byDay.set(c.day,[]);
   const parts=byDay.get(c.day);
   const prior=parts.at(-1);
   if(prior&&prior.end===c.start&&prior.tint===c.tint&&prior.value===c.marketValue){
    prior.end=c.end;
    prior.duration+=c.duration;
   }else parts.push({start:c.start,end:c.end,duration:c.duration||1,tint:c.tint,value:c.marketValue});
  }
 }
}
function timeBands(r){
 if(onFlight()||!bands.has(r))return '';
 const groups=new Map();
 for(const [d,parts] of bands.get(r)){
  const key=parts.map(p=>[p.tint,p.duration,p.value].join('|')).join('/');
  if(!groups.has(key))groups.set(key,{parts,days:[]});
  groups.get(key).days.push(day[d]);
 }
 const entries=Array.from(groups.values());
 const description=entries.map(g=>g.days.join(', ')+' · '+g.parts.map(p=>(r.rotation?'ROS':range(p.start,p.end))+' '+layerLabel(p.value)).join(' / ')).join('\n');
 return '<span class="timeBands" title="'+esc(layerNames[layer]+' for all offers · '+description)+'" aria-hidden="true">'+entries.map(g=>
  '<span class="heatTrack">'+g.parts.map(p=>'<span class="heatPart" style="'+p.tint+';flex:'+p.duration+'"></span>').join('')+'</span>'
 ).join('')+'</span>';
}
function syncHeat(){
 const btn=$('#heatSwitch');
 btn.setAttribute('aria-pressed',String(heatOn));
 btn.setAttribute('title',heatOn?'Fade heat colors to see checked windows':'Restore full heat colors');
 $('#week').classList.toggle('faded',!onFlight()&&!heatOn);
 $('#week').classList.toggle('availability',!onFlight());
}
$('#heatSwitch').onclick=()=>{heatOn=!heatOn;syncHeat()};
function countBadge(c){
 if(onFlight()||!c.checks.length)return '';
 return '<span class="checkedCount" aria-hidden="true">'+checkedWindows(c.checks)+'</span>';
}
function coverageText(){
 return hours(timeCoverage.covered)+' of '+hours(timeCoverage.total)+' with a checked show. Top times score at least 80% of the market peak on this layer. This measures program windows, not booked spots.';
}

function mapSummary(cells){
 const visible=mapRows(),valid=cells.filter(c=>c.duration&&c.on.length&&c.value!=null);
 const peak=valid.reduce((p,c)=>!p||c.score>p.score?c:p,null);
 const items=[
  [checkedOnly?'Checked on map':'All offers',visible.length,'TV and radio windows in this view'],
  [layer==='Audience'?'Peak audience':ascending()?layerNames[layer]:'Peak '+layer.toLowerCase(),peak?layerLabel(peak.value):'–',layerNotes[layer]],
  ['Top window',peak?'<small>'+peak.name+'</small>':'–','First occurrence if several windows tie'],
  ['Top time covered',timeCoverage.total?pct(timeCoverage.covered,timeCoverage.total):'–',coverageText()]
 ];
 $('#metrics').innerHTML=items.map(([k,v,t])=>'<div class="metric" title="'+esc(t)+'"><span>'+k+'</span><b>'+v+'</b></div>').join('');
}
function grid(){
 const parts=segments(scope);
 cellData=parts.filter(p=>!p.empty).flatMap(p=>p.cells);
 if(!onFlight()){
  for(const c of cellData){
   c.marketValue=layerValue(c.opts);
   c.marketScore=layerScore(c.opts);
   c.value=checkedOnly?layerValue(c.on):c.marketValue;
   c.score=checkedOnly?layerScore(c.on):c.marketScore;
  }
 }
 const peak=Math.max(1e-9,...cellData.filter(c=>c.duration).map(c=>onFlight()?c.score:c.marketScore));
 const color=v=>paint(Math.min(2.5,2.5*Math.pow(v/peak,0.75)));
 if(!onFlight()){
  prepareBands(cellData,color,peak);
  mapSummary(cellData);
 }
 const scheduledSpans=new Map(),continued=new Set();
 if(onFlight()){
  for(let d=0;d<7;d++){
   let first=null;
   for(const p of parts){
    const c=p.cells[d];
    if(!c?.on.length||p.rotation||p.empty){first=null;continue}
    if(first&&first.on.length===c.on.length&&first.on.every((r,i)=>c.on[i]===r)){
     const span=scheduledSpans.get(first.key);
     span.height++;
     span.end=c.end;
     for(const r of c.opts)if(!first.opts.includes(r))first.opts.push(r);
     continued.add(c.key);
    }else{
     first=c;
     scheduledSpans.set(c.key,{height:1,end:c.end});
    }
   }
  }
 }
 $('#krista').setAttribute('aria-pressed',String(showKrista));
 $('#pickedList').hidden=!showKrista;
 const count=scope.filter(flagged).length;
 $('#pickedList').textContent='View '+count+(hasOpenWeeks?' rate rows':count===1?' pick':' picks');
 // Use one count while the original and visible draft contain exactly the same programs.
 const samePicks=showKrista&&!onFlight()&&cellData.every(c=>{
  const refs=windowPicks(c);
  return refs.length===c.checks.length&&refs.every(r=>c.checks.includes(r));
 });
 const rows=['21px'];
 let html='<div class="time" title="Central time">CT</div>'+day.map((d,i)=>(i===5?'<div></div>':'')+'<div class="day '+(i>=5?'end ':'')+'" data-day="'+i+'">'+d+'</div>').join('');
 for(const p of parts){
  if(p.empty){
   rows.push('14px');html+='<div></div><div class="break">'+range(p.start,p.end)+'</div>';continue;
  }
  rows.push('minmax(19px,1fr)');
  html+='<div class="time" data-time="'+p.start+'" title="'+(p.rotation?'Run of schedule':range(p.start,p.end))+'">'+(p.rotation?'ROS':time(p.start))+'</div>';
  for(const c of p.cells){
   if(c.day===5)html+='<div></div>';
   if(!c.opts.length){html+='<div class="void" aria-hidden="true"></div>';continue}
   if(continued.has(c.key))continue;
   const span=scheduledSpans.get(c.key);
   if(span)c.name=day[c.day]+' '+range(c.start,span.end);
   const refs=windowPicks(c);
   const n=onFlight()?sum(c.on,r=>airCount(r,c.day,c.start)):0;
   const value=onFlight()?(n?n+(n===1?' spot':' spots'):''):layerLabel(c.value,true);
   const aria=[c.name,onFlight()?value||'No assigned spots':layerNames[layer]+' '+layerLabel(c.value),c.on.length+' of '+c.opts.length+' offers',...(onFlight()?[]:[c.checks.length+' checked',c.top?'top time':''].filter(Boolean)),...(refs.length?[orderCount(refs)+' on order',...refs.map(pickHint)]:[])].join(', ');
   const spanStyle=span?'grid-row:span '+span.height+';':'';
   const pickedClass=onFlight()?'':(c.checks.length?' hasChecks':' noChecks')+(c.top?' topTime':'');
   html+='<button class="cell '+(c.on.length?'':'empty')+(refs.length?' picked':'')+pickedClass+'" data-order-count="'+orderCount(refs)+'" data-cell="'+c.key+'" aria-pressed="'+(focus===c.key)+'" aria-label="'+esc(aria)+'" style="'+spanStyle+(onFlight()?color(c.score):c.tint)+'">'+(onFlight()?value:'<span class="mapValue">'+value+'</span>'+(samePicks?'':countBadge(c)))+'</button>';
  }
 }
 $('#grid').style.gridTemplateRows=rows.join(' ');$('#grid').innerHTML=html;
 const c=cellData.find(z=>z.key===focus);
 if(onFlight()){
  const floatingCount=sum(flightRows(),r=>floating(r,weekIndex));
  $('#readout').innerHTML='<b>'+weekLabel(weekIndex)+'</b> · '+(cellData.some(c=>c.on.length)?'One block spans the full program window.':'No spots assigned to a day this week.')+(floatingCount?' <button class="link" id="seeOpen">'+floatingCount+' spots have no assigned weekday</button>':'');
  if(floatingCount)$('#seeOpen').onclick=()=>manageLines(flightRows().filter(r=>floating(r,weekIndex)));
  $('#source').innerHTML='<span>Only spots assigned to a day are shown here.</span><span>Central time</span>';
 }else{
  $('#readout').innerHTML=c?'<strong>'+c.name+' · '+layerLabel(c.value)+'</strong> · '+c.on.length+' offers · '+c.checks.length+' checked. Compare programs on the left.':'<strong>'+layerNames[layer]+'</strong> · '+layerNotes[layer]+(checkedOnly?' Values show checked offers. Colors show all offers.':' Select a time to compare shows.');
  const key=!showKrista?'White = your picks':samePicks?'Black = order and picks':'Black = order · White = your picks';
  $('#source').innerHTML='<span>'+key+'</span><span title="'+esc(coverageText())+'">Top time ≥ 80% of peak · '+hours(timeCoverage.covered)+' of '+hours(timeCoverage.total)+'</span><span class="openKey">Top time gap</span>';
 }
}
let revealTimer;
function mark(n,reveal=false){
 clearTimeout(revealTimer);
 const target=n==null?null:offers[n];
 const gridEl=$('#grid'),keys=new Set(),dates=new Set(),times=new Set();
 const hits=[];
 if(target&&!gridEl.hidden){
  for(const c of cellData)if(c.opts.includes(target)){
   keys.add(c.key);dates.add(c.day);times.add(c.start);
  }
 }
 for(const el of $$('#grid .cell')){
  const hit=keys.has(el.dataset.cell);
  el.classList.toggle('marked',hit);
  if(hit)hits.push(el);
 }
 for(const el of $$('#grid [data-time]'))el.classList.toggle('rowMatch',times.has(+el.dataset.time));
 for(const el of $$('#grid [data-day]'))el.classList.toggle('rowMatch',dates.has(+el.dataset.day));
 gridEl.classList.toggle('tracking',hits.length>0);
 for(const el of $$('#campaign [data-line]'))el.classList.toggle('rowMatch',target!=null&&+el.dataset.line===n);
 if(!reveal||!hits.length)return;
 // Keep scroll inside the time grid. Ignore fleeting movement across rows.
 revealTimer=setTimeout(()=>{
  if(!hits[0].isConnected||!hits[0].classList.contains('marked'))return;
  const box=gridEl.getBoundingClientRect(),top=box.top+25,bottom=box.bottom-4;
  const start=hits[0].getBoundingClientRect().top,end=hits.at(-1).getBoundingClientRect().bottom;
  if(start<top||end-start>bottom-top)gridEl.scrollTop+=start-top;
  else if(end>bottom)gridEl.scrollTop+=end-bottom;
 },140);
}
function trackTable(e){
 const row=e.target.closest('.row[data-id]');
 if(row&&row.contains(e.relatedTarget))return;
 mark(row?+row.dataset.id:null,true);
}
function compareChoices(c){
 const options=c.opts.filter(eligible);
 if(options.length<2)return '';
 const ranked=options.slice().sort((a,b)=>heat(b,'Blend')-heat(a,'Blend'));
 const changes=ranked.map(r=>{
  const keep=new Set(active.filter(x=>!options.includes(x)).concat(r));
  const z=summarize(cellData.map(k=>({...k,on:k.opts.filter(x=>keep.has(x))})));
  const current=options.filter(selected).length===1&&selected(r);
  return '<tr><td><b>'+esc(r.station)+'</b><small>'+windowOf(r)+'</small></td><td>'+Math.round(heat(r,'Blend')*100)+'</td><td>'+pct(z.covered,z.minutes)+'</td><td>'+z.retained+'</td><td><button class="secondary" data-keep="'+id(r)+'" '+(current?'disabled':'')+' aria-label="Keep only '+esc(identity(r))+' for this window">'+(current?'Kept':'Keep only')+'</button></td></tr>';
 }).join('');
 return '<div class="whatif"><h3>What if you keep just one?</h3><p>Compare the effect on the whole week. Higher blend points favor audience, low CPM and your star rating.</p><table><thead><tr><th>Option</th><th>Blend pts</th><th>Time covered</th><th>Value kept</th><th></th></tr></thead><tbody>'+changes+'</tbody></table><p>Keep only removes the other options above across their full airtimes.</p></div>';
}
const dealFields=negotiationRows({list:$('#list'),editor,year:data.year,offers,esc,usd,identity,pick,proposedRate,localTarget:r=>negotiation(r)?.proposed});
function rows(){
 const c=cellData.find(x=>x.key===focus);
 const candidates=c?c.opts:scope;
 const stationFilter=state.filters[med].program;
 const query=stationFilter?.query?.toLowerCase()||'';
 const hours=stationTimeRange(stationFilter);
 const matches=r=>(!query||[r.station,r.program,r.slot,r.genre,label(r),windowOf(r)].join(' ').toLowerCase().includes(query))&&
  (!hours||!r.rotation&&r.days.length&&[-1440,0,1440].some(offset=>r.start<hours[1]+offset&&r.end>hours[0]+offset));
 const key=r=>sortKey==='program'?identity(r):sortKey==='stars'?stars(r):r[sortKey];
 listed=candidates.filter(r=>matches(r)&&(eligible(r)||(onFlight()&&c&&c.on.includes(r)))).sort((a,b)=>(sortKey==='cpm'?Number(a.cpm==null)-Number(b.cpm==null):0)||direction*(sortKey==='program'?key(a).localeCompare(key(b)):key(a)-key(b))||a.cpm-b.cpm||a.id.localeCompare(b.id));
 $('#focusBar').hidden=!c;
 if(c)$('#focusName').innerHTML='<b>'+c.name+'</b> · '+c.opts.length+' offers · '+c.opts.filter(selected).length+' checked';
 const shown=listed.filter(selected).length;
 $('#visible').innerHTML='<strong>'+shown+' of '+listed.length+'</strong> selected'+(listed.length<candidates.length?' · '+(candidates.length-listed.length)+' filtered':'');
 $('#all').disabled=shown===listed.length;$('#none').disabled=shown===0;
 $('#top').hidden=!!c||!!stationFilter||med==='Radio';
 for(const el of $$('#sort [data-sort]')){
  const on=sortKey===el.dataset.sort;
  el.classList.toggle('active',on);el.classList.toggle('ascending',direction>0);
  el.setAttribute('aria-pressed',String(on));el.title='Sort by '+el.textContent;
 }
 for(const el of $$('#sort [data-filter]')){
  const key=el.dataset.filter;
  const applied=Boolean(state.filters[med][key]);
  el.classList.toggle('filtered',applied);
  el.setAttribute('aria-label','Filter '+placementColumns[key].label+(applied?' (active)':''));
 }
 $('#pickerName').textContent=med==='TV'?'TV programs':med==='Radio'?'Radio windows':'Broadcast options';
 $('#pending').textContent=fullResearchCount==null?'All data':'All data · '+num(fullResearchCount);
 if(!c&&!stationFilter&&!$('#screen').value&&sortKey==='audience'&&!sorted)listed.sort((a,b)=>(pick(a)?.row??99)-(pick(b)?.row??99));
 const h=listed.map(r=>{
  const n=id(r),name=esc(identity(r)),when=windowOf(r),checked=selected(r);
  const status=offerStatus(r),negotiating=status==='Negotiate',target=proposedRate(r);
  const rateLabel=canNegotiate(r)?'<button type="button" class="editRate" data-edit-rate="'+n+'" aria-label="Edit rate for '+name+' '+esc(when)+'">'+usd(r.rate)+'</button>':usd(r.rate);
  const rateNote=target!=null?'Target '+usd(target,true):
   r.approvedRate!=null||r.negotiated!=null?'Quoted '+usd(submittedRate(r),true):'';
  const spots=lineSpots(r);
  const scheduleAction=editor.researchOnly||r.fixed||r.status==='Excluded'?'':'<button type="button" class="link plan" data-plan="'+n+'"'+
   (spots?' aria-description="'+num(spots)+' scheduled '+(spots===1?'spot':'spots')+'"':'')+'>Schedule spots</button>';
  const saved=!!pick(r),editable=saved&&canNegotiate(r)&&!editor.proposal;
  const title=saved&&r.days.length?identity(r).replace(/ · (?:M-F|SA|SU|SAT|SUN|M-SU) \d[^·]*$/i,''):identity(r);
  const timing=saved?'':bandLabel(r);
  const actions=placementEditButton(pickOrderId(r),identity(r))+scheduleAction;
  return '<div class="lrow row compactOffer '+(checked?'':'off')+(negotiating?' negotiating':'')+'" data-id="'+n+'">'+
   '<input type="checkbox" aria-label="'+name+' '+esc(when)+'" '+(checked?'checked':'')+'>'+
   '<button class="program" title="'+name+' · '+esc(when)+' · View source and pricing"><b>'+esc(title)+'</b>'+
   '<span class="whenHeat"><small>'+esc(when)+(weekdayBuy(r)?' · 1/day':'')+'</small>'+timeBands(r)+'</span></button>'+
   '<span class="num"><b>'+num(r.audience)+'</b></span>'+
   '<span class="num rate">'+rateLabel+(!editable&&rateNote?'<small>'+rateNote+'</small>':'')+'</span>'+
   '<span class="num">'+(r.cpm==null?'—':usd(r.cpm,true))+'</span><div class="stars" role="group" aria-label="Buyer quality">'+
   [1,2,3].map(s=>'<button class="star '+(s<=stars(r)?'on':'')+'" data-stars="'+s+'" title="'+['','Lower priority','Standard','High priority'][s]+'" aria-pressed="'+(s===stars(r))+'" aria-label="'+name+' '+when+', '+s+' star'+(s>1?'s':'')+'">'+star+'</button>').join('')+
   '</div>'+comparison(r,data.year,usd)+
   '<div class="offerTools">'+(saved?'':'<span class="status '+status+'">'+esc(status)+'</span>')+timing+actions+
   (editable?dealFields(r):'')+'</div></div>';
 }).join('');
 $('#list').innerHTML=(h||'<div class="blank">No options match this view.<br><button class="link" id="removeFilters">Clear filters</button></div>')+(checkedOnly&&!onFlight()&&c&&!stationFilter?compareChoices(c):'');
 $('#foot').textContent=(persist?'Saved in this browser. ':'Local session only. ')+(onFlight()?'Checks filter availability. Use Schedule spots to change spots.':checkedOnly?'Checks and filters control this view.':'Check programs to save your picks. The map still shows every offer.');
}
let regional;
function draw(){
 if(regional?.active())return;
 if(editor.savedOnly||editor.orderOnly){drawRightPane();return}
 const el=root.activeElement,idx=el?.closest('.row')?.dataset.id,prior=el?.dataset.cell;
 dismissTip();
 scope=ready.filter(inScope);active=scope.filter(r=>eligible(r)&&selected(r));
 for(const b of $$('[data-med]'))b.setAttribute('aria-pressed',String(!digitalMode&&b.dataset.med===med));
 drawPickerMode();
 for(const b of $$('[data-layer]'))b.setAttribute('aria-pressed',String(b.dataset.layer===layer));
 $('#layerScope').hidden=onFlight();
 syncHeat();
 for(const b of $$('[data-scope]'))b.setAttribute('aria-pressed',String(checkedOnly===(b.dataset.scope==='selected')));
 $('#allCount').textContent=scope.length;
 $('#choiceCount').textContent=active.length;
 const activeView=view!=='shows'&&previewMode==='order'?'order':view;
 for(const btn of $$('#views [data-view]'))btn.setAttribute('aria-pressed',String(btn.dataset.view===activeView));
 $('#shows').hidden=view!=='shows';
 $('.space').hidden=view==='shows';
 if(view==='shows'){drawShows();return}
 $('#campaign').hidden=!onFlight()||weekIndex!=null;$('#grid').hidden=onFlight()&&weekIndex==null;
 $('#jump').hidden=!onFlight()||weekIndex==null;$('#weekSelect').value=String(weekIndex);
 $('#panelName').textContent=onFlight()?(weekIndex!=null?'Week '+(weekIndex+1):'Schedule · '+flightLabel):'Weekly heat map';
 $('#krista').setAttribute('aria-pressed',String(showKrista));$('#pickedList').hidden=!showKrista;
 $('#pickedList').textContent='View '+scope.filter(flagged).length+(hasOpenWeeks?' rate rows':' picks');
 if(onFlight()){calendar();cellData=[]}
 if(!$('#grid').hidden&&previewMode==='heat')grid();
 if(!digitalMode)rows();
 drawRightPane();
 if(idx!=null)root.querySelector('.row[data-id="'+idx+'"] '+(el.dataset.stars?'[data-stars="'+el.dataset.stars+'"]':el.matches('input')?'input':'.program'))?.focus({preventScroll:true});
 if(idx!=null)mark(+idx);
 if(prior)root.querySelector('[data-cell="'+prior+'"]')?.focus({preventScroll:true});
}

function stationTimeRange(filter){
 if(!filter?.min&&!filter?.max)return null;
 const minutes=value=>Number(value.slice(0,2))*60+Number(value.slice(3,5));
 const start=filter.min?minutes(filter.min):0;
 const end=filter.max?minutes(filter.max):1440;
 return [start,end<start?end+1440:end===start?end+1:end];
}
function resetView(){
 closeColumnFilter();
 focus=null;$('#list').scrollTop=0;
}
function toggle(xs,yes){
 const set=new Set(state.on);
 for(const r of xs){if(yes)set.add(id(r));else set.delete(id(r))}
 state.on=[...set].sort((a,b)=>a-b);
}
$('#medium').onclick=e=>{
 const b=e.target.closest('[data-med]');if(!b)return;
 digitalMode=false;med=b.dataset.med;resetView();remember();draw();
};
$('#layerScope').onclick=e=>{
 const b=e.target.closest('[data-scope]');if(!b)return;
 checkedOnly=b.dataset.scope==='selected';
 draw();
};
function chooseLayer(value){
 layer=value;
 checkedOnly=false;
 draw();
}
$('#layers').onclick=e=>{const b=e.target.closest('[data-layer]');if(b)chooseLayer(b.dataset.layer)};
let sorted=false;
$('#sort').onclick=e=>{
 const filter=e.target.closest('[data-filter]');
 if(filter){openColumnFilter(filter);return}
 const k=e.target.closest('[data-sort]')?.dataset.sort;if(!k)return;
 closeColumnFilter();
 sorted=true;
 direction=k===sortKey?-direction:['program','rate','cpm'].includes(k)?1:-1;
 sortKey=k;$('#list').scrollTop=0;rows();
};
const placementColumns={
 program:{label:'Station & time',timed:true},
 audience:{label:'Audience'},
 rate:{label:'Rate',currency:true},
 cpm:{label:'CPM',currency:true},
 stars:{label:'Quality',min:1,max:3}
};
const columnFilter=$('#columnFilter'),columnMin=$('#columnMin'),columnMax=$('#columnMax'),columnQuery=$('#columnQuery');
columnFilter.insertAdjacentHTML('beforebegin',Object.entries(placementColumns).map(([key,{label}])=>
 '<div class="sortColumn"><button type="button" data-sort="'+key+'"><span>'+esc(label)+'</span></button>'+
 '<button type="button" data-filter="'+key+'" aria-controls="columnFilter" aria-expanded="false" title="Filter '+esc(label)+'">'+icon('filter',13)+'</button></div>'
).join(''));
let filterTrigger=null;
function closeColumnFilter(restoreFocus=false){
 if(!filterTrigger)return;
 columnFilter.hidden=true;
 filterTrigger.setAttribute('aria-expanded','false');
 if(restoreFocus)filterTrigger.focus({preventScroll:true});
 filterTrigger=null;
}
function openColumnFilter(trigger){
 const same=trigger===filterTrigger;
 closeColumnFilter(same);
 if(same)return;
 filterTrigger=trigger;
 const key=trigger.dataset.filter;
 const {label,timed,currency,min=0,max}=placementColumns[key];
 const values=state.filters[med][key]??{};
 $('#columnFilterTitle').textContent=label;
 $('#columnSearchField').hidden=!timed;
 columnQuery.value=values.query??'';
 $('#columnMinLabel').textContent=timed?'From time':currency?'Min ($)':'Min';
 $('#columnMaxLabel').textContent=timed?'To time':currency?'Max ($)':'Max';
 for(const [bound,input] of [['min',columnMin],['max',columnMax]]){
  input.type=timed?'time':'number';
  input.min=timed?'':String(min);
  input.max=max==null?'':String(max);
  input.step=timed?'60':currency?'0.01':'1';
  input.value=values[bound]??'';
  input.setCustomValidity('');
 }
 columnFilter.hidden=false;
 trigger.setAttribute('aria-expanded','true');
 const header=$('#sort').getBoundingClientRect(),anchor=trigger.getBoundingClientRect();
 columnFilter.style.left=Math.max(6,Math.min(anchor.left-header.left,header.width-columnFilter.offsetWidth-6))+'px';
 columnFilter.classList.toggle('above',header.bottom+columnFilter.offsetHeight>innerHeight&&header.top>columnFilter.offsetHeight);
 (timed?columnQuery:columnMin).focus({preventScroll:true});
}
function updateColumnFilter(values){
 const key=filterTrigger.dataset.filter;
 closeColumnFilter(true);
 if(Object.values(values).some(Boolean))state.filters[med][key]=values;
 else delete state.filters[med][key];
 remember();draw();
}
columnFilter.oninput=()=>columnMax.setCustomValidity('');
columnFilter.onsubmit=event=>{
 event.preventDefault();
 if(!filterTrigger)return;
 if(columnMin.type==='number'&&columnMin.value&&columnMax.value&&columnMin.valueAsNumber>columnMax.valueAsNumber){
  columnMax.setCustomValidity('Max must be at least Min.');
  columnMax.reportValidity();
  return;
 }
 updateColumnFilter({min:columnMin.value,max:columnMax.value,query:columnQuery.value.trim()});
};
$('#clearColumnFilter').onclick=()=>updateColumnFilter({});
document.addEventListener('click',event=>{
 if(!filterTrigger||event.composedPath().some(el=>el===columnFilter||el===filterTrigger))return;
 event.preventDefault();
 event.stopPropagation();
 closeColumnFilter(true);
},{capture:true,signal});
$('#all').onclick=()=>saveChange(()=>toggle(listed,true),'Visible options added');
$('#top').onclick=()=>saveChange(()=>{
 toggle(listed,false);toggle(listed.filter(r=>r.shortlist),true);
},'Applied the app’s top 15 audiences including ties within each medium');
$('#top').title='Select only programs in the top 15 audiences per medium, including ties, among the rows shown';
$('#none').onclick=()=>saveChange(()=>toggle(listed,false),'Visible options cleared');
$('#list').onchange=e=>{
 const el=e.target;if(!el.matches('input[type=checkbox]'))return;
 const r=offers[+el.closest('.row').dataset.id];
 saveChange(()=>toggle([r],el.checked),identity(r)+(el.checked?' added':' removed'));
};
$('#list').onclick=e=>{
 const rate=e.target.closest('[data-edit-rate]');
 if(rate){detail(offers[Number(rate.dataset.editRate)],true);return}
 if(e.target.dataset.plan!=null){editFlight(offers[+e.target.dataset.plan]);return}
 if(e.target.dataset.keep){
  const r=offers[+e.target.dataset.keep],slot=cellData.find(x=>x.key===focus);
  if(slot?.opts.includes(r)&&eligible(r))saveChange(()=>{
   toggle(slot.opts.filter(eligible),false);toggle([r],true);
  },'Kept '+identity(r)+' for this window');
  return;
 }
 if(e.target.id==='removeFilters'){
  $('#screen').value='';state.filters[med]={};remember();draw();return;
 }
 const row=e.target.closest('[data-id]');if(!row)return;
 const n=+row.dataset.id,btn=e.target.closest('[data-stars]');
 if(btn){saveChange(()=>state.ratings[n]=+btn.dataset.stars,identity(offers[n])+' rated '+btn.dataset.stars);return}
 if(e.target.closest('.program'))detail(offers[n]);
};
$('#list').onmouseover=trackTable;
$('#list').onfocusin=trackTable;
$('#list').onfocusout=e=>{if(!e.target.closest('.row')?.contains(e.relatedTarget))mark(null)};
$('#list').onmouseleave=()=>mark(null);
$('#list').onscroll=()=>{const row=$('#list .row:hover');mark(row?+row.dataset.id:null)};
$('#krista').onclick=()=>{
 const y=$('#list').scrollTop;
 showKrista=!showKrista;draw();$('#list').scrollTop=y;
 $('#live').textContent=showKrista?market+' order windows are outlined. Your selections are unchanged.':market+' order overlay hidden.';
};
$('#grid').onclick=e=>{
 const b=e.target.closest('[data-cell]');if(!b)return;
 focus=focus===b.dataset.cell?null:b.dataset.cell;sorted=false;
 $('#list').scrollTop=0;draw();
};
$('#unfocus').onclick=()=>{resetView();draw()};
const popup=$('#tip'),mapGrid=$('#grid');
let tipAnchor=null,tipTimer,pendingCell,lastX;
function cancelTipMove(){
 clearTimeout(tipTimer);
 pendingCell=undefined;
}
function dismissTip(){
 cancelTipMove();
 if(!tipAnchor)return;
 tipAnchor.setAttribute('aria-expanded','false');
 tipAnchor=null;
 popup.hidden=true;
 for(const el of $$('.glow,.home'))el.classList.remove('glow','home');
}
function placeTip(){
 const box=tipAnchor.getBoundingClientRect();
 const right=box.left<popup.offsetWidth+8;
 popup.classList.toggle('right',right);
 popup.style.left=(right?box.right:box.left-popup.offsetWidth)+'px';
 popup.style.top=Math.max(8,Math.min(innerHeight-popup.offsetHeight-8,box.top+box.height/2-popup.offsetHeight/2))+'px';
}
function tip(el){
 cancelTipMove();
 if(el===tipAnchor)return;
 dismissTip();if(!el)return;
 const c=cellData.find(k=>k.key===el.dataset.cell);
 if(!c)return;
 tipAnchor=el;
 el.setAttribute('aria-expanded','true');
 el.setAttribute('aria-controls','tip');
 for(const r of c.opts)root.querySelector('.row[data-id="'+id(r)+'"]')?.classList.add('glow');
 for(const h of $$('[data-day="'+c.day+'"],[data-time="'+c.start+'"]'))h.classList.add('home');
 const refs=windowPicks(c);
 const nSpots=onFlight()?sum(c.on,r=>airCount(r,c.day,c.start)):0;
 const metric=onFlight()?nSpots+(nSpots===1?' spot':' spots')+' in this window':layerNames[layer]+' · '+layerLabel(c.value);
 const options=measureRows(c.opts).sort((a,b)=>Number(refs.includes(b))-Number(refs.includes(a))||Number(c.on.includes(b))-Number(c.on.includes(a)));
 popup.innerHTML='<div class="tipBody"><div class="tipHead"><b id="tipTitle">'+c.name+'</b><small>'+metric+' · '+c.on.length+' of '+c.opts.length+' offers'+(onFlight()?'':' · '+c.checks.length+' checked'+(c.top?' · Top time':''))+'</small></div>'+
  '<div class="tipRows">'+options.map((r,i)=>
   '<button type="button" class="bar" data-offer="'+id(r)+'" aria-haspopup="dialog"'+(i>=5?' hidden':'')+'>'+
   '<span><span class="sr">Open details for </span><span class="tipName">'+esc(identity(r))+'</span>'+
   '<small>'+(refs.includes(r)?'<b>On order</b> · ':'')+esc(windowOf(r)+(displayTiming(r)?' · '+displayTiming(r):''))+'</small>'+
   '<small>'+num(r.audience)+' per spot · '+usd(r.cpm,true)+' CPM</small>'+
   (refs.includes(r)?'<small class="pace">'+pace(r)+'</small>':'')+'</span><em>'+(c.on.includes(r)?(selected(r)?'✓ ':'')+'★'.repeat(stars(r)):onFlight()?'':eligible(r)?'Off':'Filtered')+'</em></button>').join('')+'</div>'+
   (options.length>5?'<button type="button" class="more">View all '+options.length+' offers</button>':'')+'</div>';
 popup.hidden=false;
 placeTip();
}
function queueTip(cell,delay){
 cancelTipMove();
 if(cell===tipAnchor)return;
 pendingCell=cell;
 tipTimer=setTimeout(()=>tip(cell),delay);
}
// Give diagonal movement toward the offers time to cross adjacent cells.
mapGrid.onmousemove=e=>{
 const cell=e.target.closest('[data-cell]');
 const toward=tipAnchor&&(popup.classList.contains('right')?e.clientX>lastX:e.clientX<lastX);
 lastX=e.clientX;
 if(cell===pendingCell&&!toward)return;
 queueTip(cell,toward?300:cell?85:170);
};
function leaveTip(e){
 if(popup.contains(e.relatedTarget)||tipAnchor?.contains(e.relatedTarget))return;
 queueTip(null,180);
}
mapGrid.onmouseleave=popup.onmouseleave=leaveTip;
popup.onmouseenter=popup.onfocusin=cancelTipMove;
mapGrid.onscroll=dismissTip;
mapGrid.onfocusin=e=>{if(e.target.matches('[data-cell]:focus-visible'))tip(e.target)};
mapGrid.onfocusout=popup.onfocusout=e=>{
 if(!popup.contains(e.relatedTarget)&&e.relatedTarget!==tipAnchor)dismissTip();
};
mapGrid.onkeydown=e=>{
 if(e.key==='ArrowDown'&&e.target.matches('[data-cell]')){
  e.preventDefault();tip(e.target);popup.querySelector('[data-offer]').focus();
 }
};
popup.onclick=e=>{
 const button=e.target.closest('button');
 if(!button)return;
 if(button.classList.contains('more')){
  const extra=$$('#tip [data-offer][hidden]');
  for(const row of extra)row.hidden=false;
  extra[0].focus({preventScroll:true});
  button.hidden=true;
  placeTip();
  extra[0].scrollIntoView({block:'nearest'});
  return;
 }
 const offer=offers[button.dataset.offer];
 if(offer)detail(offer);
};
window.addEventListener('scroll',dismissTip,{signal});window.addEventListener('resize',dismissTip,{signal});
const dlg=$('#dialog');
let modalVersion=0,busyControls=[];
function modalBusy(busy){
 if(busy){
  busyControls=[...dlg.querySelectorAll('button,input,select')].filter(control=>!control.disabled);
  for(const control of busyControls)control.disabled=true;
 }else{
  for(const control of busyControls)control.disabled=false;
  busyControls=[];
 }
}
dlg.addEventListener('cancel',event=>{if(busyControls.length)event.preventDefault()},{signal});
dlg.addEventListener('close',()=>editor.onModalChange?.(false),{signal});
function modal(title,html,buttons=[]){
 modalVersion++;
 dismissTip();$('#title').textContent=title;$('#inside').innerHTML=html;$('#actions').replaceChildren();
 for(const [label,action,primary] of buttons){
  const b=document.createElement('button');b.className=primary?'primary':'secondary';b.textContent=label;b.onclick=action;$('#actions').append(b);
 }
 $('#actions').hidden=!buttons.length;dlg.showModal();editor.onModalChange?.(true);$('#inside').scrollTop=0;
}
const close=()=>dlg.close();
$('#close').onclick=close;
$('#pickedList').onclick=()=>{
 const refs=scope.filter(flagged).sort((a,b)=>a.days[0]-b.days[0]||a.start-b.start||a.station.localeCompare(b.station));
 modal(market+' broadcast order',
  '<p>'+(hasOpenWeeks?orderCount(refs)+' order lines · '+refs.length+' rate rows':refs.length+' '+(refs.length===1?'selection':'selections'))+' · '+sum(refs,r=>pick(r).spots)+' spots · '+flightLabel+'</p>'+
  '<table><thead><tr><th>Program window</th><th>Spots by week</th><th>Total</th><th>Your map</th></tr></thead><tbody>'+
  refs.map(r=>'<tr><td><b>'+esc(pickName(r))+'</b><small>'+windowOf(r)+(pick(r).timing?' · '+pick(r).timing+' · '+usd(r.rate):weekdayBuy(r)?' · 1 each weekday · 5 per week':'')+'</small></td><td>'+pick(r).weekly.join(' / ')+'</td><td>'+pick(r).spots+'</td><td>'+(!eligible(r)?'Filtered':selected(r)?'Included':'Unchecked')+'</td></tr>').join('')+
  '</tbody></table><p>Each outline covers a recurring program window. The black number counts order programs in each window. This reference stays visible even when you uncheck or filter out a show.</p>'+
  '<p><small>Source · Saved '+market+' order, revision '+data.krista.revision+'.</small></p>',[['Back to map',close]]);
};

root.addEventListener('keydown',e=>{
 if(dlg.open||e.key!=='Escape')return;
 if(filterTrigger){closeColumnFilter(true);return}
 if(tipAnchor){
  if(popup.contains(root.activeElement))tipAnchor.focus({preventScroll:true});
  dismissTip();
 }else if(focus){resetView();draw()}
},{signal});
const byId=new Map(data.research.records.map(x=>[x.id,x]));
const srcLabel=(x,research)=>research.sources[x.source]?.name||'Broadcast research';
function rawValue(v){
 if(v==null||v==='')return '';
 if(typeof v!=='object')return String(v);
 return (v.value??v.raw??'')+' '+(v.unit||'')+(v.raw!=null&&String(v.value)!==v.raw?' (raw '+v.raw+')':'');
}
function indexResearch(research){
 const {records,columns}=research;
 return records.map(x=>{
 const t=x.med==='TV',c=x.c;
 const column=label=>c[columns[x.med].indexOf(label)];
 const station=column('Station'),program=t?column('Program'):'',period=column(t?'Book':'Period')||'Unknown',
  slot=column(t?'Schedule':'Daypart'),aud=column(t?'Audience count':'AQH (people)'),price=column('Spot rate')?.value;
 const audience=typeof aud==='number'?aud:aud?.value;
 return {x,station,period,slot,program,aud:audience,price,text:[x.kind,x.loc,srcLabel(x,research),...c.map(rawValue)].join(' ').toLowerCase()};
 });
}
const refState={kind:'',station:'',period:'',query:'',page:0};
let fullResearch;
const sourceRequests=new Map();
function showResearchLoad(title,request,show,retry,back){
 modal(title,'<p role="status">Loading research…</p>',[['Back',back]]);
 const current=modalVersion;
 request.then(result=>{
  if(!signal.aborted&&dlg.open&&current===modalVersion)show(result);
 }).catch(()=>{
  if(!signal.aborted&&dlg.open&&current===modalVersion)
   modal(title,'<p role="status">Research is unavailable. Try again or reload if the order changed.</p>',
    [['Back',back],['Retry',retry,true]]);
 });
}
function researchBrowser(){
 fullResearch??=editor.loadResearch().then(research=>({research,rows:indexResearch(research)})).catch(error=>{
  fullResearch=undefined;
  throw error;
 });
 showResearchLoad(market+' research',fullResearch,({research,rows})=>renderResearch(research,rows),researchBrowser,close);
}
let fullResearchCount;
function renderResearch(research,researchRows){
 const {records,sources}=research;
 fullResearchCount=records.length;
 $('#pending').textContent='All data · '+num(fullResearchCount);
 const filters=[['kind','Source types',z=>z.x.kind],['station','Stations',z=>z.station],['period','Books and periods',z=>z.period]];
 const select=([key,label,get])=>'<select aria-label="'+label+'" data-ref="'+key+'"><option value="">All '+label.toLowerCase()+'</option>'+[...new Set(researchRows.map(get))].sort().map(v=>'<option '+(refState[key]===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
 modal(market+' research · '+num(records.length)+' records',
 (research.unavailable.length?'<p class="note">'+esc(research.unavailable.join(' and '))+' research is unavailable.</p>':'')+
 '<p>'+['TV','Radio'].map(m=>num(records.filter(r=>r.med===m).length)+' '+m+' records · '+offers.filter(r=>r.medium===m).length+' offers').join(' / ')+' across '+Object.keys(sources).length+' files.</p>'+

 '<div class="rFilters"><input id="lookup" type="search" aria-label="Search all records" placeholder="Program, time or file" value="'+esc(refState.query)+'">'+filters.map(select).join('')+'</div>'+
 '<div id="rCounts" class="bar"></div><div id="rList"></div>',[['Back to map',close]]);
 function redraw(){
  const q=refState.query.trim().toLowerCase();
  const rows=researchRows.filter(z=>(!q||z.text.includes(q))&&filters.every(([k,,get])=>!refState[k]||refState[k]===get(z)));
  const a=refState.page*50;
  $('#rCounts').innerHTML='<strong>'+(rows.length?num(a+1)+'–'+num(Math.min(rows.length,a+50))+' of ':'')+num(rows.length)+' records</strong><div class="inline"><button class="link" data-resetref>Reset filters</button><button class="link" data-page="-1" '+(a===0?'disabled':'')+'>Previous</button><button class="link" data-page="1" '+(a+50>=rows.length?'disabled':'')+'>Next</button></div>';
  $('#rList').innerHTML='<table><thead><tr><th>Station / source type</th><th class="desc">Program / time</th><th>Book / period</th><th>Audience</th><th>Submitted</th></tr></thead><tbody>'+rows.slice(a,a+50).map(({x,station,period,slot,program,aud,price})=>
    '<tr><td><button class="link" data-record="'+esc(x.id)+'">'+esc(station)+'</button><small>'+esc(x.kind)+'</small></td><td class="desc">'+esc(program)+'<small>'+esc(slot)+'</small></td><td>'+esc(period)+'</td><td>'+(aud==null?'':num(aud))+'</td><td>'+(price==null?'':usd(Math.round(price*100)))+'</td></tr>').join('')+'</tbody></table>';
  $('#rList').scrollTop=0;
 }
 $('#lookup').oninput=e=>{refState.query=e.target.value;refState.page=0;redraw()};
 for(const f of $$('[data-ref]'))f.onchange=()=>{refState[f.dataset.ref]=f.value;refState.page=0;redraw()};
 $('#rCounts').onclick=e=>{
  if(e.target.hasAttribute('data-resetref')){Object.assign(refState,{kind:'',station:'',period:'',query:'',page:0});renderResearch(research,researchRows)}
  else if(e.target.dataset.page){refState.page+=+e.target.dataset.page;redraw()}
 };
 $('#rList').onclick=e=>{
  const x=records.find(row=>row.id===e.target.dataset.record);
  if(x){const y=$('#rList').scrollTop;rawDetail(x,research,()=>{renderResearch(research,researchRows);$('#rList').scrollTop=y})}
 };
 redraw();
}
function openSource(record,back){
 const saved=byId.get(record);
 if(saved){rawDetail(saved,data.research,back);return}
 if(!sourceRequests.has(record))sourceRequests.set(record,editor.loadResearch(record).catch(error=>{
  sourceRequests.delete(record);
  throw error;
 }));
 showResearchLoad('Source row',sourceRequests.get(record),research=>rawDetail(research.records[0],research,back),
  ()=>openSource(record,back),back);
}
function rawDetail(x,research,back){
 const r=x.card&&offers.find(r=>r.id===x.card);
 const actions=[['Back',back]];
 if(r)actions.push(['View offer',()=>detail(r),true]);
 modal(x.kind,'<p>'+esc(srcLabel(x,research))+' · '+esc(x.loc)+' · '+esc(x.market)+'</p><dl>'+
 x.c.map((v,j)=>v==null||v===''?'':'<dt>'+esc(research.columns[x.med][j])+'<small> '+esc(v.locator)+'</small></dt><dd>'+esc(rawValue(v))+'</dd>').join('')+'</dl>',actions);
}
function detail(r,focusRate=false,editingRate=false){
 const x=byId.get(r.record);
 const terms=negotiation(r);
 const proposed=proposedRate(r),recorded=proposed??r.negotiated;
 const rateDisplay=recorded==null?'None recorded':usd(recorded,true);
 const source=[x?srcLabel(x,data.research):r.sourceName,x?.loc||r.locator].filter(Boolean).join(' · ');
 const prior=r.priorRate==null?[]:[[(data.year-1)+' order rate',usd(r.priorRate,true)]];
 const values=[['Status',offerStatus(r)],['Submitted time',r.originalSlot||r.slot],...(r.originalSlot&&r.originalSlot!==r.slot?[['Negotiated time',r.slot]]:[]),['Submitted audience',num(r.submitted)],['Map audience per spot',num(r.audience)],['Audience source',r.basis+' · '+r.demo],['Original price per spot',usd(submittedRate(r),true)],...prior,['Negotiated rate',rateDisplay],['Price used for the order',usd(r.rate,true)],['Gross CPM',usd(r.cpm,true)],['Signal coverage',r.coverage==null?'Unverified':r.coverage+'%'+(r.mapping?' · '+r.mapping:'')],['Submitted flight',r.flight||'Unknown'],['Buyer quality',stars(r)+' / 3'],['Source',source||'Broadcast research']];
 const rateEditor=editingRate?'<form id="rateNegotiation" aria-label="Edit negotiated rate">'+
  '<label class="rateInput"><span aria-hidden="true">$</span><input id="negotiatedRate" type="number" aria-label="Negotiated rate per spot" aria-describedby="negotiationStatus" min="0" max="1000000" step="0.01" value="'+(proposed==null?'':(proposed/100).toFixed(2))+'"></label>'+
  '<div class="rateActions"><button type="button" class="secondary" id="cancelRateEdit">Cancel</button>'+
  '<button type="submit" class="primary">Save</button></div>'+
  (editor.proposal?'<label><input id="needsNegotiation" type="checkbox" '+(offerStatus(r)==='Negotiate'?'checked':'')+'> Needs negotiation</label>':'')+
  '<small id="negotiationStatus">'+(editor.proposal?'Leave the rate blank to flag a placement without a target.':'Save a blank or zero to clear the proposal.')+'</small><small id="negotiationSaveStatus" role="status"></small></form>':
  '<div id="rateNegotiation"><div class="rateActions"><span>'+esc(rateDisplay)+'</span>'+
  '<button type="button" class="secondary" id="editNegotiatedRate" aria-label="Edit negotiated rate">Edit</button>'+
  (pick(r)?'<button type="button" class="primary" id="approveRate" '+(proposed==null?'disabled':'')+'>'+ (editor.proposal?'Use rate in draft':'Approve rate')+'</button>':'')+'</div>'+
  (offerStatus(r)==='Negotiate'?'<small id="negotiationStatus">'+(!terms&&r.negotiation?.target==null&&proposed!=null?'Suggested from the '+(data.year-1)+' order · ':'')+(editor.proposal?'Needs negotiation':'Pending approval')+'</small>':'')+
  '<small id="rateSaveStatus" role="status"></small></div>';
 if(pick(r))values.unshift([market+' order',pace(r)]);
 const reasons=r.why.map(s=>s==='Audience missing'?(r.audience?'No comparable March hourly audience. The proposal value is shown for research.':'No measured audience supplied.'):s);
 modal(identity(r),'<p>'+esc(r.program)+' · '+windowOf(r)+'</p>'+(reasons.length?'<p class="note">'+esc(reasons.join(' · '))+'</p>':'')+
 '<dl>'+values.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+(k==='Negotiated rate'&&canNegotiate(r)?rateEditor:
  k==='Status'&&v==='Negotiate'?'<span class="status Negotiate">Negotiate</span>':esc(v))+'</dd>').join('')+'</dl>'+
 (r.ratingRefs.length?'<h3>March hourly audience</h3>'+r.ratingRefs.map(key=>{const z=byId.get(key);return '<button class="link refHour" data-hour="'+esc(key)+'">'+esc(z.c[3])+' · '+num(z.c[5].value)+'</button>'}).join(''):''),
 editor.proposal?[['Source row',()=>openSource(r.record,()=>detail(r))],['Close',close,true]]:
 [['Source row',()=>openSource(r.record,()=>detail(r))],[selected(r)?'Uncheck':'Check on map',()=>{close();saveChange(()=>toggle([r],!selected(r)))}],...(editor.researchOnly||r.fixed||r.status==='Excluded'?[]:[['Add to order',()=>editFlight(r),true]])]);
 for(const b of $$('[data-hour]'))b.onclick=()=>openSource(b.dataset.hour,()=>detail(r));
 if(!canNegotiate(r))return;
 if(editingRate){
  const input=$('#negotiatedRate');
  $('#cancelRateEdit').onclick=()=>detail(r,true);
  if(editor.proposal)input.oninput=()=>{if(input.valueAsNumber>0)$('#needsNegotiation').checked=true};
  $('#rateNegotiation').onsubmit=async event=>{
   event.preventDefault();
   const next=positiveRate(Math.round(input.valueAsNumber*100));
   if(editor.proposal){
    const active=$('#needsNegotiation').checked;
    const target=active?next:null;
    const status=$('#negotiationSaveStatus');
    modalBusy(true);
    status.textContent='Saving negotiation…';
    const error=await editor.onNegotiation(pick(r).original.id,{target,active});
    modalBusy(false);
    if(error){status.textContent=error;return}
    saveChange(()=>{state.negotiations[r.id]={proposed:target,active}},'Draft negotiation saved');
   }else if(editor.regional&&pick(r)){
    modalBusy(true);
    const error=await editor.saveBroadcast({kind:'negotiation',lineId:pick(r).original.id,target:next,note:r.negotiation?.note??''});
    modalBusy(false);
    if(error){$('#negotiationSaveStatus').textContent=error;return}
    close();return;
   }else if(next!==proposed||(!terms&&editor.regional)){
    if(editor.regional){
     try{storeOfferRate(data.orderId,r,next)}
     catch{$('#negotiationSaveStatus').textContent='This browser could not save the proposal.';return}
    }
    saveChange(()=>{state.negotiations[r.id]={proposed:next}},
     next==null?'Negotiation proposal cleared':'Negotiation proposal saved');
   }
   detail(r,true);
  };
  input.focus();
  return;
 }
 const edit=$('#editNegotiatedRate'),approve=$('#approveRate');
 edit.onclick=()=>detail(r,true,true);
 if(approve)approve.onclick=async()=>{
  if(proposed==null)return;
  modalBusy(true);
  editor.onEditing(true);
  const status=$('#rateSaveStatus');
  status.textContent=editor.proposal?'Updating draft rate…':'Checking verified rate…';
  const error=await editor.saveBroadcast({kind:'rate',lineId:pick(r).original.id,rate:proposed});
  editor.onEditing(false);
  modalBusy(false);
  if(error){status.textContent=error;return}
  close();
 };
 if(focusRate)edit.focus();
}
$('#pending').onclick=researchBrowser;

/*SHOWS*/
/*PANE*/
if(data.research.unavailable.length){
 const message=$('#researchAvailability');
 message.textContent=data.research.unavailable.join(' and ')+' research is unavailable. Saved placements are still shown.';
 message.hidden=false;
}
if(!Object.keys(data.krista.picks).length&&data.digital.length){digitalMode=true;previewMode='order'}
refreshOrderSelection();resetView();draw();
regional=regionalRates({$,editor,data,esc,num,usd,windowOf,programName,signal,
 onLocal:(id,proposed)=>{state.negotiations[id]={proposed};remember()},
});
return ()=>{lifetime.abort();root.replaceChildren()};
}

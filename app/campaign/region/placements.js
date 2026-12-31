// Server values stay in cents. A quote enriches its own saved placement only.
const weekStart=d=>{
 if(!d)return '';
 const t=new Date(d+'T00:00:00Z');
 t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7);
 return t.toISOString().slice(0,10);
};
function fromLine(m,o,index){
 const d=o.media==='Digital',rate=d?o.total:o.rate;
 return {id:m.id+'_saved_'+index,media:o.media,station:o.station||o.vendor||'',show:o.program||'',
  format:o.format,hours:o.days,firm:o.vendor,imps:d?o.imps:o.audience,submitted:o.audience,
  amount:o.amount,fee:o.fee,quote:d?rate:null,localRate:rate,cpm:d?o.originalCpm:null,
  source:o.source,locator:o.locator,start:o.start||m.start,end:o.end||m.end,pos:index,order:o,lineId:o.id};
}
// Retain only IDs explicitly removed here. Historical bulk imports also replaced
// whole sets of line IDs, so replaying every previous line would duplicate orders.
const removedKey=m=>'region.removed.'+boot.id+'.'+m.orderId;
function initMarket(m){
 m.rows=[];m.more=[];m.scheduleOnly=[];m.planningRows=[];
 m.start=m.start||boot.year+'-01-01';m.end=m.end||boot.year+'-12-31';
 m.anchor=weekStart(m.start);
 m.header={start:m.start,end:m.end,clientName:boot.name,number:'',date:'',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',notes:''};
 m.sheet={budget:m.available,header:boot.name,after:[]};
}
const noteSource=r=>r.noteSource||r;
const placementNote=r=>records[noteSource(r).id]?.note??r.sheetNote??'';
function rememberDecision(r,d){
 records[r.id]={rate:d.rate,note:d.note,approved:d.rate!=null&&d.approved_rate===d.rate,approvedRate:d.approved_rate,version:d.version};
}
function addOffer(m,r,shortlist,decision){
 r.m=m;
 if(decision)rememberDecision(r,decision);
 if(shortlist){m.rows.push(r);rows.push(r)}else m.more.push(r);
 byId.set(r.id,r);
 plan.set(r.id,{on:false,scheduled:false,weeks:weeks.map(()=>0),count:0,edited:false});
}
// Quote readiness and the buyer's negotiation decision are independent.
function quoteStatus(c,audience){
 if(!c.researchRowId||!(c.rate>0)||c.publishedRate===false){
  return {label:'Review',kind:'review',help:'This placement has no usable spot rate linked to a rep quote. Check the source in Details.'};
 }
 if(c.tieredQuote!==false&&(c.invalidQuoteDates||!c.quoteStart||!c.quoteEnd)){
  return {label:'Review',kind:'review',help:'The schedule needs dates before this rate can be used.'+(c.flight?' The source lists '+c.flight+'.':'')};
 }
 const availability=c.submittedWindow?'Rep dates '+c.submittedWindow+'.':c.tieredQuote?'Applies '+date(c.quoteStart)+' – '+date(c.quoteEnd)+'.':'Single rate for the campaign flight.';
 const missing=audience>0?'':' '+(c.audienceNote||'No usable audience was supplied, so CPM is unavailable.');
 if(c.status==='Negotiate'||c.negotiationTarget!=null){
  const reason=c.priorRate!=null&&c.rate>c.priorRate?'The quote of '+money(c.rate)+' is above last year’s '+money(c.priorRate)+'. ':'';
  return {label:'Negotiate',kind:'negotiate',help:reason+'Discuss the price with the rep. The quote applies until you approve a new rate. '+availability+missing};
 }
 return {label:'Eligible',kind:'eligible',help:'You can schedule this placement at the rep’s quoted rate. '+availability+missing+' Selecting it only adds it for consideration.'};
}
function statusPill(label,kind,help,extra=''){
 return '<span class="statusPill '+kind+extra+'" tabindex="0" data-help="'+esc(help)+'" aria-description="'+esc(help)+'">'+esc(label)+'</span>';
}
function decisionPill(r){
 const saved=records[r.id];
 if(drafts[r.id])return statusPill('Private draft','pending','Save or approve to share this edit.',' state');
 if(saved?.approved)return statusPill('Approved','eligible','This rate is approved for scheduling.',' state');
 if(saved?.rate!=null)return statusPill('In negotiation','negotiate',saved.approvedRate!=null?
  'Saved and awaiting approval. Scheduling still uses '+money(saved.approvedRate)+'.':
  'Saved and awaiting approval.',' state');
 return '<span class="state unpriced">'+esc(r.sheetRate?'Sheet '+money(r.sheetRate):'')+'</span>';
}
function placementPills(r){
 const q=r.readiness;
 const showQuote=q&&(q.kind==='review'||(records[r.id]?.rate==null&&!drafts[r.id]));
 return (showQuote?statusPill(q.label,q.kind,q.help,' readiness'):'')+decisionPill(r);
}

// A shared top-layer tip stays visible inside scrolling lists, split panes and the picker.
const statusTip=document.createElement('div');
statusTip.id='statusTip';
statusTip.setAttribute('popover','manual');
statusTip.setAttribute('role','tooltip');
document.body.append(statusTip);
let tipOwner;
function hideStatusTip(){
 if(!tipOwner)return;
 if(statusTip.hidePopover)statusTip.hidePopover();
 else statusTip.hidden=true;
 tipOwner=null;
}
function showStatusTip(e){
 const pill=e.target.closest('.statusPill');
 if(!pill||tipOwner===pill)return;
 hideStatusTip();
 tipOwner=pill;
 (pill.closest('dialog')||document.body).append(statusTip);
 statusTip.textContent=pill.dataset.help;
 if(statusTip.showPopover)statusTip.showPopover();
 else statusTip.hidden=false;
 const box=pill.getBoundingClientRect(),w=statusTip.offsetWidth,h=statusTip.offsetHeight;
 statusTip.style.left=Math.max(8,Math.min(innerWidth-w-8,box.left+(box.width-w)/2))+'px';
 statusTip.style.top=(box.top>=h+14?box.top-h-6:Math.max(8,Math.min(box.bottom+6,innerHeight-h-8)))+'px';
}
if(!statusTip.showPopover)statusTip.hidden=true;
for(const type of ['pointerover','focusin'])document.addEventListener(type,showStatusTip);
for(const type of ['pointerout','focusout'])document.addEventListener(type,e=>{if(e.target===tipOwner)hideStatusTip()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideStatusTip()});
document.addEventListener('scroll',hideStatusTip,true);
window.addEventListener('resize',hideStatusTip);
document.addEventListener('click',hideStatusTip,true);

// KWWL supplied both a dated avail and a multi-period audience report.
// Only the avail represents bookable inventory. Preserve each report observation
// and its independent decision in Details, without copying prices between keys.
function kwwlListings(campaign,m,cards,decisions){
 if(campaign.id!=='d4d1cf68-9534-4573-aa04-038badd64625'||campaign.year!==2027||
    m.id!=='epic3-iowa-city-cedar-rapids'||m.region!=='Mid')return cards;
 const normalize=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
 const groups=new Map();
 for(const c of cards){
  if(c.medium!=='TV'||normalize(c.station)!=='kwwl-tv'||!c.program||!c.slot||!c.key)continue;
  const key=JSON.stringify([normalize(c.program).replace(/^kwwl-tv /,''),normalize(c.slot),c.rate]);
  if(!groups.has(key))groups.set(key,{avails:[],reports:[]});
  const group=groups.get(key);
  if(/\bTrender Report\b/i.test(c.sourceName)){
   group.reports.push(c);
  }else if(/\bAvails?\b/i.test(c.sourceName)&&c.researchRowId&&c.rate>0&&!c.invalidQuoteDates&&
    c.quoteStart&&c.quoteEnd&&c.quoteStart<=m.start&&c.quoteEnd>=m.end){
   group.avails.push(c);
  }
 }
 const hidden=new Set(),linked=new Map();
 for(const {avails,reports} of groups.values()){
  if(avails.length!==1||!reports.length)continue;
  const [offer]=avails;
  const decision=decisions.get(offer.key);
  const research=reports.map(c=>{
   hidden.add(c);
   const d=decisions.get(c.key);
   return {key:c.key,source:c.sourceName,locator:c.locator,audience:c.quotedImpressionsPerSpot??c.audience,
    note:d?.note,rate:d?.rate,approved:d?.approved_rate};
  });
  const conflict=research.some(q=>(q.approved!=null&&q.approved!==decision?.approved_rate)||
   (q.rate!=null&&q.rate!==decision?.rate));
  const hasWork=q=>q&&(q.rate!=null||q.approved_rate!=null||q.note?.trim());
  const listed=offer.onKwwlSheet||reports.some(c=>c.onKwwlSheet);
  const keep=listed||hasWork(decision)||research.some(q=>q.approved!=null||q.rate!=null||q.note?.trim());
  const checked=[offer,...reports].some(q=>m.pendingChecks?.has(JSON.stringify([m.id,q.key])));
  // Keep all unique dated offers when the optional sheet read is unavailable.
  if(offer.onKwwlSheet===false&&!keep&&!checked)hidden.add(offer);
  linked.set(offer,{...offer,research,conflict,shortlist:!!(keep||checked||offer.shortlist||reports.some(c=>c.shortlist))});
 }
 return cards.filter(c=>!hidden.has(c)).map(c=>linked.get(c)||c);
}

// Reconcile only the audited TV stations. Keep the complete source list for
// existing order links. Never copy a decision from one source key to another.
function midListings(campaign,m,cards,unquoted,decisions){
 const stations={
  'epic3-boise':'KTVB','epic3-denver':'KCNC','epic3-hill-cincinnati':'WCPO',
  'epic3-colorado-springs':'KKTV','epic3-des-moines':'WHO','epic3-fort-wayne':'WANE',
  'epic3-kansas-city':'WDAF','epic3-hill-knoxville':'WBIR','epic3-hill-nashville':'WTVF'
 };
 const station=stations[m.id];
 if(campaign.id!=='d4d1cf68-9534-4573-aa04-038badd64625'||campaign.year!==2027||m.region!=='Mid'||!station)
  return {cards,unquoted};
 const callsign=v=>String(v||'').toUpperCase().split('-')[0];
 const time=v=>String(v||'').toLowerCase().replace(/[–—]/g,'-').replace(/\s+/g,'');
 const title=(v,slot)=>{
  const parts=String(v||'').split(' · ');
  if(time(parts.at(-1))===time(slot))parts.pop();
  return parts.join(' ').toUpperCase().replace(new RegExp('^'+station+' '),'')
   .replace(/\bSUNDAY\b/g,'SUN').replace(/[^A-Z0-9]/g,'');
 };
 const isDated=c=>c.researchRowId&&c.rate>0&&!c.invalidQuoteDates&&c.quoteStart&&c.quoteEnd&&
  c.quoteStart<=m.start&&c.quoteEnd>=m.end;
 const used=c=>{
  const d=decisions.get(c.key);
  return d?.note?.trim()||d?.rate!=null||d?.approved_rate!=null;
 };
 const groups=new Map(),hidden=new Set(),linked=new Map();
 for(const c of cards){
  if(c.medium!=='TV'||callsign(c.station)!==station||!c.slot||!c.program||!c.key)continue;
  const key=time(c.slot);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(c);
 }
 for(const group of groups.values()){
  const sheet=group.filter(c=>c.sheetAudience>0);
  if(!sheet.length||new Set(sheet.map(c=>c.sheetAudience)).size!==1)continue;
  const audience=sheet[0].sheetAudience;
  const candidates=sheet.filter(c=>c.quotedImpressionsPerSpot===audience&&isDated(c));
  if(!candidates.length)continue;
  if(group.some(c=>!isDated(c)||c.rate!==candidates[0].rate))continue;
  // Prefer the exact sheet audience with Sarah's existing work. Two identical
  // approvals may have independent notes. Retain both in the source details.
  const saved=candidates.filter(used);
  const winner=(saved.length?saved:candidates).slice().sort((a,b)=>a.key.localeCompare(b.key))[0];
  const decision=decisions.get(winner.key);
  const sameDecision=c=>{
   const d=decisions.get(c.key);
   return !used(c)||candidates.includes(c)&&d?.approved_rate!=null&&d.approved_rate===d.rate&&
    d.rate===decision?.rate&&d.approved_rate===decision?.approved_rate;
  };
  // A KTVB worksheet note or counter stays on its own listing. Only other
  // copies can introduce a competing decision.
  if(!group.every(c=>(station==='KTVB'&&c===winner)||sameDecision(c)))continue;
  let copies=[];
  if(station==='KTVB'){
   if(group.length<2||group.some(c=>title(c.program,c.slot)!==title(winner.program,winner.slot)||
     c.format!==winner.format||!/\bKTVB[- ]Avail/i.test(c.sourceName)))continue;
   copies=group.filter(c=>c!==winner);
  }else if(station==='KCNC'){
   // A renewal was also submitted with the timeslot as its title.
   if(group.length!==2||sheet.length!==2||candidates.length!==1||!used(winner))continue;
   const other=group.find(c=>c!==winner);
   if(used(other)||other.quotedImpressionsPerSpot!=null||time(other.program)!==time(other.slot)||
     other.source!==winner.source||other.quoteStart!==winner.quoteStart||other.quoteEnd!==winner.quoteEnd)continue;
   copies=[other];
  }else{
   if(group.length!==1)continue;
   copies=unquoted.filter(o=>o.media==='TV'&&!o.notesOnly&&!used(o)&&callsign(o.station)===station&&
    time(o.days)===time(winner.slot)&&o.audience===audience&&title(o.program,o.days)===title(winner.program,winner.slot)&&
    ((!o.start||o.start<=m.start)&&(!o.end||o.end>=m.end)||
     (station==='WTVF'&&o.start>m.start&&o.start<=m.end&&o.end===m.end)));
   if(copies.length!==1)continue;
  }
  if(copies.some(c=>m.pendingChecks?.has(JSON.stringify([m.id,c.key]))))continue;
  const alternatives=copies.map(c=>{
   hidden.add(c);
   const d=decisions.get(c.key);
   return {source:c.sourceName||'Campaign placement',locator:c.locator,program:c.program,
    placementId:c.placementId,audience:c.quotedImpressionsPerSpot??c.audience,quote:c.rate,
    start:c.quoteStart||c.start,end:c.quoteEnd||c.end,note:d?.note,rate:d?.rate,approved:d?.approved_rate};
  });
  linked.set(winner,{...winner,alternatives,shortlist:group.some(c=>c.shortlist)||copies.some(c=>!c.medium)});
 }
 return {cards:cards.filter(c=>!hidden.has(c)).map(c=>linked.get(c)||c),unquoted:unquoted.filter(c=>!hidden.has(c))};
}

function attachOffers(m,{cards,digital:offers,digitalAmendments=[],unavailable,saved,unquoted,planning=[],ranges=[],missingRanges=0}){
 const decisions=new Map(saved.map(d=>[d.quote_key,d]));
 m.cards=cards;
 m.digitalAmendments=digitalAmendments;
 const visible=midListings(boot,m,kwwlListings(boot,m,cards,decisions),unquoted,decisions);
 for(const range of ranges)attachRange(m,range,decisions.get(range.key));
 for(const c of visible.cards){
  const start=c.quoteStart,end=c.quoteEnd;
  const booking=c.tieredQuote===false?{start:m.start,end:m.end}:{
   start:start&&start>m.start?start:m.start,end:end&&end<m.end?end:m.end,
  };
  if(booking.start>booking.end)continue;
  const quote=c.rate,audience=c.quotedImpressionsPerSpot;
  const readiness=c.conflict?{kind:'review',label:'Review',help:'A report has a different saved price. Check the source records in Details before scheduling.'}:quoteStatus(c,audience);
  addOffer(m,{id:m.id+'_offer_'+c.index,key:c.key,rank:c.rank,dates:c.radioQuoteDates,media:c.medium,format:c.format,
   rangeSource:c.rangeToken&&!c.conflict?c:undefined,
   show:c.program||'',station:c.station||'',hours:c.slot||'',rep:c.rep,firm:c.firm,imps:c.audience,submitted:audience,research:c.research,alternatives:c.alternatives,
   email:c.email,placementId:c.placementId,radioQuoteStatus:c.medium==='Radio'?c.radioQuoteStatus:undefined,
   quote,prior:c.priorImpressionsPerSpot,paid:c.priorRate,paidCPM:c.priorCpm,
   cpm:c.quotedCpm,
   source:c.sourceName,locator:c.locator,quoteStart:start,quoteEnd:end,sourceKey:c.researchRowId,quoteCard:c,
   status:readiness.label,readiness,start:booking.start,end:booking.end,
   unavailable:readiness.kind==='review'},c.shortlist,decisions.get(c.key));
 }
 offers.forEach((o,i)=>{
  if(o.start>m.end||o.end<m.start)return;
  addOffer(m,{id:m.id+'_digital_'+i,key:o.key,sourceKey:o.id,terms:o,media:'Digital',
   station:o.vendor||o.station||'',show:o.program,format:o.format,firm:o.vendor,imps:o.imps,
   amount:o.amount,fee:o.fee,quote:o.total,cpm:o.originalCpm,source:o.source,locator:o.locator,
   start:o.start,end:o.end},true,decisions.get(o.key));
 });
 m.planningRows=planning.map(o=>{
  const r={id:m.id+'_planning_'+o.id,m,planning:true,midDigitalPlan:o.midDigitalPlan,planKey:o.key,sourceKey:o.id,terms:o,media:'Digital',
   station:o.station,show:o.program,format:o.format,firm:o.vendor,imps:o.imps,amount:o.amount,fee:o.fee,
   quote:o.total,cpm:o.originalCpm,hours:o.days,source:o.source,locator:o.locator,
   readiness:{kind:'review',label:'Planning draft',help:o.notes},start:o.start,end:o.end};
  byId.set(r.id,r);
  plan.set(r.id,{on:false,scheduled:false,weeks:weeks.map(()=>0),count:0,edited:false});
  return r;
 });
 for(const o of visible.unquoted){
  const d=o.media==='Digital';
  addOffer(m,{id:m.id+'_catalog_'+o.id.slice(8),key:o.key,media:o.media,sourceKey:o.id,unquoted:true,notesOnly:o.notesOnly,
   station:o.station||o.vendor||'',show:o.program,firm:o.vendor,format:o.format,hours:o.days,
   start:o.start,end:o.end,imps:d?o.imps:o.audience,submitted:o.audience,quote:null,cpm:null,
   source:'Campaign placement',readiness:o.notesOnly?null:{kind:'negotiate',label:'No quote',help:'No quoted price is available. Enter a negotiated price to approve it for scheduling.'}
  },true,decisions.get(o.key));
 }
 m.notice=unavailable?.length?unavailable.join(', ')+' quotes unavailable':'';
 if(missingRanges)m.notice+=' Review '+missingRanges+' negotiated range(s) with changed or unavailable sources.';
}
// Keep in-flight and completed reads on the market, never on a tab's DOM.
// A phase switch can join a quote request and then fetch only its missing order.
async function loadBatch(batch,mode){
 const params=new URLSearchParams({campaignId:boot.id,bundle:mode});
 for(const m of batch)params.append('market',m.id);
 const result=await sendRequest('/campaign/region?'+params);
 for(const m of batch){
  const data=result.find(item=>item.id===m.id);
  if(!data||mode!=='schedule'&&!data.quotes||mode!=='offers'&&data.order?.id!==m.id)
   throw Error('Incomplete market response. Reload to retry.');
 }
 for(const m of batch){
  const {quotes,order}=result.find(item=>item.id===m.id);
  if(quotes&&!m.loaded){
   loadWork(m,quotes.work||[]);
   attachOffers(m,quotes);
   m.loaded=true;
   restoreChecks(m);
   restoreWork(m);
  }
  if(order&&!m.ready){
   attachSchedule(m,order);
   m.ready=true;
  }
 }
}
const loadMode=(m,scheduling)=>m.ready||(!scheduling&&m.loaded)?'':m.loaded?'schedule':scheduling?'both':'offers';
async function ensureMarkets(batch,scheduling){
 const pending=new Set(batch.map(m=>m.reading).filter(Boolean));
 for(const mode of ['both','schedule','offers']){
  const next=batch.filter(m=>!m.reading&&loadMode(m,scheduling)===mode);
  if(!next.length)continue;
  const read=loadBatch(next,mode).finally(()=>{for(const m of next)delete m.reading});
  for(const m of next)m.reading=read;
  pending.add(read);
 }
 await Promise.all(pending);
 // A request started in Negotiations might have delivered only the quotes.
 if(scheduling&&batch.some(m=>!m.ready))await ensureMarkets(batch,true);
}
async function loadRemaining(token){
 const scheduling=phase!==0;
 const queue=(scheduling?visibleMarkets():roster()).filter(m=>loadMode(m,scheduling));
 async function nextBatch(){
  const batch=queue.splice(0,3);
  try{await ensureMarkets(batch,scheduling)}
  catch{
   if(token!==renderId)return;
   // Isolate a failed market so it cannot suppress the rest of its batch.
   for(const m of batch){
    if(token!==renderId)return;
    try{await ensureMarkets([m],scheduling)}
    catch{m.notice='Market unavailable. Reload to retry.'}
   }
  }
  return batch;
 }
 // Keep quote rendering sequential. Allow two independent reads for
 // schedules, where the active sheet is already usable and each batch
 // replaces only its own placeholders.
 async function fill(){
  let pending=queue.length&&nextBatch();
  while(pending){
   const batch=await pending;
   if(token!==renderId||!batch)return;
   pending=queue.length&&nextBatch();
   if(!phase)refreshOffers(batch);
   else if(phase===1)refreshSheets(batch);
  }
 }
 await Promise.all(scheduling?[fill(),fill()]:[fill()]);
}

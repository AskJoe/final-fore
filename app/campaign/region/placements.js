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
 m.rows=[];m.more=[];m.scheduleOnly=[];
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
 if(!c.researchRowId||!(c.rate>0)){
  return {label:'Review',kind:'review',help:'This placement has no usable spot rate linked to a rep quote. Check the source in Details.'};
 }
 if(c.invalidQuoteDates||!c.quoteStart||!c.quoteEnd){
  return {label:'Review',kind:'review',help:'The schedule needs dates before this rate can be used.'+(c.flight?' The source lists '+c.flight+'.':'')};
 }
 const availability='Applies '+date(c.quoteStart)+' – '+date(c.quoteEnd)+'.';
 const missing=audience>0?'':' No audience was supplied, so CPM is unavailable.';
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
 if(drafts[r.id])return statusPill('Unsaved','pending','Your changes have not been saved.',' state');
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

function attachOffers(m,{cards,digital:offers,unavailable,saved,unquoted}){
 const decisions=new Map(saved.map(d=>[d.quote_key,d]));
 m.cards=cards;
 for(const c of cards){
  const start=c.quoteStart,end=c.quoteEnd;
  if(start&&m.end&&start>m.end||end&&m.start&&end<m.start)continue;
  const quote=c.rate,audience=c.quotedImpressionsPerSpot;
  const readiness=quoteStatus(c,audience);
  addOffer(m,{id:m.id+'_offer_'+c.index,key:c.key,rank:c.rank,dates:c.radioQuoteDates,media:c.medium,format:c.format,
   show:c.program||'',station:c.station||'',hours:c.slot||'',rep:c.rep,firm:c.firm,imps:c.audience,submitted:audience,
   quote,prior:c.priorImpressionsPerSpot,paid:c.priorRate,paidCPM:c.priorCpm,
   cpm:c.quotedCpm,
   source:c.sourceName,locator:c.locator,quoteStart:start,quoteEnd:end,sourceKey:c.researchRowId,
   status:readiness.label,readiness,start:start&&start>m.start?start:m.start,end:end&&end<m.end?end:m.end,
   unavailable:readiness.kind==='review'},c.shortlist,decisions.get(c.key));
 }
 offers.forEach((o,i)=>{
  if(o.start>m.end||o.end<m.start)return;
  addOffer(m,{id:m.id+'_digital_'+i,key:o.key,sourceKey:o.id,terms:o,media:'Digital',
   station:o.vendor||o.station||'',show:o.program,format:o.format,firm:o.vendor,imps:o.imps,
   amount:o.amount,fee:o.fee,quote:o.total,cpm:o.originalCpm,source:o.source,locator:o.locator,
   start:o.start,end:o.end},true,decisions.get(o.key));
 });
 for(const o of unquoted){
  const d=o.media==='Digital';
  addOffer(m,{id:m.id+'_catalog_'+o.id.slice(8),key:o.key,media:o.media,sourceKey:o.id,unquoted:true,notesOnly:o.notesOnly,
   station:o.station||o.vendor||'',show:o.program,firm:o.vendor,format:o.format,hours:o.days,
   start:o.start,end:o.end,imps:d?o.imps:o.audience,submitted:o.audience,quote:null,cpm:null,
   source:'Campaign placement',readiness:o.notesOnly?null:{kind:'negotiate',label:'No quote',help:'No quoted price is available. Enter a negotiated price to approve it for scheduling.'}
  },true,decisions.get(o.key));
 }
 m.notice=unavailable?.length?unavailable.join(', ')+' quotes unavailable':'';
}
const loadingRegions=new Map();
function loadOffers(){
 const key=region;
 if(!loadingRegions.has(key))loadingRegions.set(key,fetchOffers().finally(()=>loadingRegions.delete(key)));
 return loadingRegions.get(key);
}
async function fetchOffers(){
 const queue=roster().filter(m=>!m.loading&&!m.loaded);
 async function nextMarket(){
  while(queue.length){
   const m=queue.shift();
   if(m.loading||m.loaded||m.region!==region)continue;
   m.loading=true;
   try{
    const response=await fetch('/campaign/region?'+new URLSearchParams({campaignId:boot.id,market:m.id}));
    if(!response.ok)throw Error();
    attachOffers(m,await response.json());m.loaded=true;
   }catch{m.notice='Quotes unavailable. Reload to retry.'}
   finally{m.loading=false}
   if(region!==m.region||phase||!$('#list'))continue;
   const section=document.getElementById('m-'+m.id);
   if(section&&!section.querySelector('.dealEditor')&&!section.contains(document.activeElement)){
    const scroller=$('#list'),before=section.offsetHeight,above=section.getBoundingClientRect().bottom<=scroller.getBoundingClientRect().top+38;
    list(false,section.querySelector('.group'));
    if(above)scroller.scrollTop+=(document.getElementById('m-'+m.id)?.offsetHeight??0)-before;
   }
   else if(!$('#list .dealEditor')&&!$('#list').contains(document.activeElement))list();
  }
 }
 await Promise.all([nextMarket(),nextMarket(),nextMarket()]);
}

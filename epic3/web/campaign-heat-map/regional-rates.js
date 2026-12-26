import {comparison,negotiationRows} from './negotiation.js';

export const marketStorage=(market,source,revision)=>'ff-workbook-'+market+'-order-windows-v3-'+source+'-'+revision;
const savedTarget=terms=>terms?.pending!==false&&Number.isSafeInteger(terms?.proposed)&&terms.proposed>0?terms.proposed:null;

// Preserve explicitly saved, unplaced offers across unrelated order revisions.
// Match their exact source, period, and price. Ratings still use the revision.
const browserKey=order=>'ff-workbook-offer-rates-'+order;
const fingerprint=r=>JSON.stringify([r.id,r.source,r.station,r.program,r.quoteStart,r.quoteEnd,r.rate]);
export function readOfferRates(order){
 try{return JSON.parse(localStorage.getItem(browserKey(order)))??{}}catch{return {}}
}
export function offerTerms(saved,r){
 const terms=saved[r.id];
 return terms?.quote===fingerprint(r)?terms:null;
}
export function storeOfferRate(order,r,proposed,note){
 const rates=readOfferRates(order);
 rates[r.id]={quote:fingerprint(r),proposed,note:note??offerTerms(rates,r)?.note??''};
 localStorage.setItem(browserKey(order),JSON.stringify(rates));
}
function browserRates(market){
 if(Object.values(readOfferRates(market.order)).some(savedTarget))return true;
 const prefix='ff-workbook-'+market.id+'-order-windows-v3-';
 try{
  return Object.keys(localStorage).some(key=>{
   if(!key.startsWith(prefix)||!key.endsWith('-'+market.revision))return false;
   const terms=JSON.parse(localStorage.getItem(key))?.state?.negotiations;
   return Object.values(terms??{}).some(savedTarget);
  });
 }catch{return false}
}
function readState(key){
 try{return JSON.parse(localStorage.getItem(key))?.state}catch{return null}
}

export function regionalRates({$,editor,data,esc,num,usd,windowOf,programName,signal,onLocal}){
 const api=editor.regional,tab=$('#ratesTab'),panel=$('#regionalRates');
 if(!api||editor.savedOnly)return;
 const {state}=api,list=$('#ratesList'),group=$('#ratesGroup'),notice=$('#ratesNotice'),refresh=$('#refreshRates');
 const offers=[];
 let generation=0,saving=false;
 tab.hidden=false;
 group.value=state.group;
 const note=text=>{notice.textContent=text;notice.hidden=!text};
 const key=r=>JSON.stringify([r.marketId,r.id]);
 const name=r=>r.market+' · '+r.station+' · '+programName(r);
 const fields=negotiationRows({
  list,year:data.year,offers,esc,usd,identity:name,draftKey:key,
  pick:r=>({original:{id:r.lineId}}),proposedRate:()=>null,localTarget:r=>r.local,
  editor:{
   rateDrafts:state.drafts,onEditing:editor.onEditing,
   async saveBroadcast(change,r){
    state.scroll=window.scrollY;
    if(!r.lineId){
     if(change.kind!=='negotiation')return 'Add this offer to an order before approving a rate.';
     try{
      storeOfferRate(r.order,r,change.target,change.note);
      if(r.marketId===data.marketId)onLocal(r.id,change.target);
      return null;
     }catch{return 'This browser could not save the proposal.'}
    }
    saving=true;
    group.disabled=refresh.disabled=true;
    try{return await api.save(r.marketId,r.revision,change)}
    finally{saving=false;group.disabled=refresh.disabled=false}
   },
  },
  afterSave:()=>load(),
 });
 function row(r){
  const title=r.station+' · '+programName(r).replace(/ · (?:M-F|SA|SU|SAT|SUN|M-SU) \d[^·]*$/i,'');
  const meta=[r.market,r.medium,r.rep||'Rep unknown',r.firm||'Firm unknown'].map(esc).join(' · ');
  const quality='<span class="rateStars" aria-label="Quality '+r.quality+' out of 3" title="Buyer quality">'+
   '★'.repeat(r.quality)+'<span>'+'★'.repeat(3-r.quality)+'</span></span>';
  const tools=!r.fixed?fields(r):'<strong>Negotiated '+usd(r.local??r.negotiation?.target??r.approvedRate,true)+'</strong>';
  return '<article class="regionalRow" data-id="'+r.position+'">'+
   '<div class="rateMeta"><a href="/campaign/workbook?market='+encodeURIComponent(r.marketId)+'" title="Open market order">'+meta+'</a>'+
   '<span>'+(r.local?'This browser':r.approvedRate!=null&&r.negotiation?.target==null?'Approved':'Saved')+'</span></div>'+
   '<div class="rateMain"><div><b title="'+esc(title)+'">'+esc(title)+'</b><small>'+esc(windowOf(r))+'</small></div>'+
   '<div><small>Audience</small>'+num(r.audience)+'</div><div><small>Rate</small>'+usd(r.rate)+'</div>'+
   '<div><small>CPM</small>'+(r.cpm==null?'—':usd(r.cpm,true))+'</div>'+quality+'</div>'+
   comparison(r,data.year,usd)+'<div class="offerTools">'+tools+'</div></article>';
 }
 function render(){
  const groups=new Map();
  for(const r of offers){
   const label=r[state.group]||('Unknown '+(state.group==='firm'?'rep firm':'rep'));
   if(!groups.has(label))groups.set(label,[]);
   groups.get(label).push(r);
  }
  list.innerHTML=[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([label,rows])=>
   '<section><h3>'+esc(label)+' <span>'+rows.length+'</span></h3>'+
   rows.map(row).join('')+'</section>').join('');
 }
 async function load(){
  const token=++generation;
  const stale=()=>signal.aborted||token!==generation;
  refresh.disabled=group.disabled=true;
  list.replaceChildren();offers.length=0;note('');
  const summary=$('#ratesSummary');
  summary.textContent='Checking saved rates across the region…';
  try{
   const {region,markets}=await api.index();
   if(stale())return;
   $('#ratesTitle').textContent=region+' region · Negotiated rates';
   const jobs=markets.map(m=>({...m,browser:browserRates(m)})).filter(m=>m.saved||m.browser);
   const failed=[],partial=[],results=new Map();
   // Bound concurrent TV and radio reads, even when every market has rates.
   async function worker(){
    while(jobs.length&&!stale()){
     const m=jobs.shift();
     try{
      const result=await api.load(m.id,m.order,m.revision,m.browser);
      if(stale())return;
      const stored=readState(marketStorage(m.id,result.source,m.revision));
      if(result.unavailable.length)partial.push(m.title);
      const saved=readOfferRates(m.order);
      const rows=result.cards.flatMap(r=>{
       const terms=r.lineId?null:offerTerms(saved,r);
       const local=savedTarget(terms??stored?.negotiations?.[r.id]);
       if(!local&&r.negotiation?.target==null&&r.approvedRate==null)return [];
       const rating=stored?.ratings?.[r.index];
       return [{...r,market:m.title,marketId:m.id,order:m.order,revision:m.revision,local,
        negotiation:terms?{note:terms.note,target:local}:r.negotiation,quality:[1,2,3].includes(rating)?rating:2}];
      });
      results.set(m.id,rows);
     }catch{failed.push(m.title)}
    }
   }
   await Promise.all([worker(),worker(),worker()]);
   if(stale())return;
   for(const m of markets)for(const r of results.get(m.id)??[])offers.push({...r,position:offers.length});
   summary.textContent=offers.length+' saved '+(offers.length===1?'rate':'rates')+' · '+(markets.length-failed.length)+' of '+markets.length+' markets checked';
   note([failed.length?'Could not load '+failed.join(', ')+'. Refresh to retry.':'',
    partial.length?'Some quotes are unavailable in '+partial.join(', ')+'.':''].filter(Boolean).join(' '));
   render();
   if(state.scroll)window.scrollTo(0,state.scroll);
   if(!offers.length&&!failed.length&&!partial.length)list.innerHTML='<div class="ratesEmpty"><strong>No negotiated rates saved yet</strong>'+
    '<p>Enter a rate on an order row and select Save. Rates from every market in this region will appear here.</p></div>';
  }catch{
   if(!stale()){summary.textContent='';note('Unable to check this region. Refresh to try again.')}
  }finally{if(!stale())refresh.disabled=group.disabled=false}
 }
 group.onchange=()=>{state.group=group.value;render()};
 refresh.onclick=()=>{
  if(state.drafts.size)return note('Save your edits or press Escape in each edited row before refreshing.');
  load();
 };
 function open(){
  if($('#inlinePlacement form')){$('#inlinePlacement form input, #inlinePlacement form textarea')?.focus();return}
  if(editor.rateDrafts?.size){
   $('#list .deal .draftSave:not(:disabled)')?.closest('.deal')?.querySelector('input')?.focus();
   const message=$('#list .deal .draftSave:not(:disabled)')?.closest('.deal')?.querySelector('.dealMessage');
   if(message){
    message.querySelector('span').textContent='Save your edits or press Escape before viewing regional rates.';
    message.hidden=false;
   }
   return;
  }
  state.active=true;
  panel.hidden=false;
  $('.space').hidden=$('#shows').hidden=true;
  for(const b of $('#views').querySelectorAll('[data-view]'))b.setAttribute('aria-pressed','false');
  for(const b of $('#medium').querySelectorAll('button'))b.setAttribute('aria-pressed','false');
  tab.setAttribute('aria-pressed','true');
  window.scrollTo(0,0);
  load();
 }
 tab.onclick=()=>{if(!state.active){state.scroll=0;open()}};
 if(state.active)open();
 const controls={
  active:()=>state.active,
  close(){
   if(!state.active)return true;
   if(saving||state.drafts.size){
    note('Save your edits or press Escape in each edited row before changing views.');
    return false;
   }
   generation++;
   state.active=false;
   panel.hidden=true;
   tab.setAttribute('aria-pressed','false');
   return true;
  },
 };
 $('#medium').addEventListener('click',event=>{
  if(event.target.closest('button')&&!controls.close())event.stopImmediatePropagation();
 },true);
 return controls;
}

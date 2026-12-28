// Browser-tab preferences only. Reload prices, notes, approvals and orders from the server.
const viewKey=()=> 'region.view.2.'+boot.id+'.'+region;
const checkKey=r=>JSON.stringify([r.m.id,r.key]);
let positions={};
function restoreChecks(m){
 if(!m.pendingChecks)return;
 for(const r of offersFor(m)){
  if(m.pendingChecks.has(checkKey(r))||r.research?.some(q=>m.pendingChecks.has(JSON.stringify([m.id,q.key]))))
   considered.add(r.id);
 }
 delete m.pendingChecks;
}
function visibleAnchor(area){
 const box=area.getBoundingClientRect();
 const section=Array.from(area.children).find(s=>s.getBoundingClientRect().bottom>box.top+40);
 if(!section||!section.matches("section"))return null;
 const card=Array.from(section.querySelectorAll('article')).find(el=>el.getBoundingClientRect().bottom>box.top+40);
 const el=card||section;
 return {market:section.id.slice(2)||byId.get(card?.dataset.item)?.m.id,card:card?.dataset.item,offset:el.getBoundingClientRect().top-box.top,y:area.scrollTop};
}
function rememberView(){
 if(!region)return;
 const area=$('#list'),sheet=$('#orderScroll'),pdf=$('#orderScroller'),side=$('#selectedList');
 if(area){
  const anchor=visibleAnchor(area);
  if(anchor){
   positions.list=anchor;
   if(!focusMarket&&anchor.market)focusMarket=anchor.market;
  }
 }
 if(side&&focusMarket){
  const section=document.getElementById('section-'+focusMarket);
  positions[phase]={market:focusMarket,left:side.scrollTop,
   y:sheet&&section?sheet.scrollTop-section.offsetTop:pdf?.scrollTop,x:pdf?.scrollLeft};
 }
 const checks=new Set();
 for(const m of roster()){
  if(m.pendingChecks)for(const key of m.pendingChecks)checks.add(key);
  for(const r of offersFor(m))if(considered.has(r.id))checks.add(checkKey(r));
 }
 try{
  sessionStorage.setItem(viewKey(),JSON.stringify({
   positions,focusMarket,chosen:[...chosen],media:[...schedMedia],query,group,status,scope,collapsed:[...collapsed],
   checks:[...checks],metrics:[...metricViews],placements:[...placementViews],pickers:[...pickerViews],
   sortKey,direction,leftRatio,orderRatio,picksHidden,orderHidden,zoom:orderZoom.mode
  }));
 }catch{}
}
function restoreView(){
 clearViewSettings();collapsed.clear();
 let state={};
 try{state=JSON.parse(sessionStorage.getItem(viewKey()))||{}}catch{}
 const ids=roster().map(m=>m.id);
 const strings=arr=>Array.isArray(arr)?arr.filter(v=>typeof v==='string'):[];
 const choice=(v,options)=>options.includes(v)?v:options[0];
 positions=state.positions||{};
 focusMarket=ids.includes(state.focusMarket)?state.focusMarket:'';
 chosen=new Set(Array.isArray(state.chosen)?ids.filter(id=>state.chosen.includes(id)):ids);
 if(!chosen.size&&state.chosen?.length)chosen=new Set(ids);
 schedMedia=new Set(Array.isArray(state.media)?channels.filter(t=>state.media.includes(t)):channels);
 query=typeof state.query==='string'?state.query:'';
 status=choice(state.status,views);
 group=choice(state.group,['Market','Rep','Rep firm','Channel','Station']);
 scope=choice(state.scope,['Combined','Shortlist','Checked']);
 for(const key of strings(state.collapsed))collapsed.add(key);
 // A selection may be cleared before other markets finish loading.
 // Only keep pending selections for the market that owns them.
 const checks=new Map();
 for(const key of strings(state.checks)){
  try{
   const [id]=JSON.parse(key);
   if(!checks.has(id))checks.set(id,new Set());
   checks.get(id).add(key);
  }catch{}
 }
 for(const m of roster()){
  m.pendingChecks=checks.get(m.id);
  if(m.loaded)restoreChecks(m);
 }
 for(const [map,settings] of [[metricViews,state.metrics],[placementViews,state.placements],[pickerViews,state.pickers]]){
  if(!Array.isArray(settings))continue;
  for(const entry of settings){
   if(!Array.isArray(entry))continue;
   const [key,v]=entry;
   if(typeof key!=='string'||!v||typeof v!=='object')continue;
   if(v.sort&&!metricFields.some(([field])=>field===v.sort))continue;
   if(v.ranges&&Object.entries(v.ranges).some(([k,r])=>!metricFields.some(([f])=>k===f)||!r||[r.min,r.max].some(x=>x!=null&&!Number.isFinite(x))))continue;
   map.set(key,{...v,...(map!==placementViews?{ranges:v.ranges||{}}:{})});
  }
 }
 sortKey=orderKeys.includes(state.sortKey)?state.sortKey:'';
 direction=state.direction===-1?-1:1;
 leftRatio=Number.isFinite(state.leftRatio)?state.leftRatio:null;
 orderRatio=Number.isFinite(state.orderRatio)?state.orderRatio:null;
 picksHidden=!!state.picksHidden;orderHidden=!!state.orderHidden;
 orderZoom.mode=Number.isFinite(state.zoom)&&state.zoom>=25&&state.zoom<=250?state.zoom:'fit';
}
function restoreList(area,anchor){
 if(!anchor)return;
 const section=document.getElementById('m-'+anchor.market);
 const el=anchor.card&&Array.from((section||area).querySelectorAll('article')).find(a=>a.dataset.item===anchor.card);
 if(el||section)area.scrollTop+=(el||section).getBoundingClientRect().top-area.getBoundingClientRect().top-(el?anchor.offset:0);
 else area.scrollTop=anchor.y||0;
}
function restorePanes(m){
 const pos=positions[phase];
 if(!m||pos?.market!==m.id)return;
 const side=$('#selectedList'),pdf=$('#orderScroller'),area=$('#orderScroll');
 if(side)side.scrollTop=pos.left||0;
 if(pdf)pdf.scrollTo(pos.x||0,pos.y||0);
 if(area)area.scrollTop=document.getElementById('section-'+m.id).offsetTop+(pos.y||0);
}
window.addEventListener('pagehide',rememberView);

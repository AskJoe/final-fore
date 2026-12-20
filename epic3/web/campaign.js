'use strict';
const $=id=>document.getElementById(id);
const make=(tag,value='',cls='')=>{const node=document.createElement(tag);node.textContent=value;if(cls)node.className=cls;return node;};
const currency=c=>c==null?'':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
const dateText=s=>s?Number(s.slice(5,7))+'/'+Number(s.slice(8,10))+'/'+s.slice(2,4):'';
const clone=x=>JSON.parse(JSON.stringify(x));
let catalog,draft,view,dirty=false,saving=false,valid=true,sequence=0,pending=false;
const workflow='broadcast';
let broadcastScope,broadcastBudget;
let invalidInputs=new Map();
const inputKey=input=>input.id||input.getAttribute('aria-label');
const recoveryPrefix='ffm.campaign.recovery.v1.',activeCampaignKey='ffm.campaign.active.v1.broadcast';
let autosaveTimer,saveTask=null,editVersion=0,recoveryAvailable=true,lastRecalculation=Promise.resolve();

async function api(path,body){
 const response=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 let data;try{data=await response.json();}catch{throw Error('The app could not be reached. Your edits are still on this page.');}
 if(!response.ok)throw Error(data.error||'Unable to complete the request.');return data;
}
// The last server answers are kept on this computer so the page can open from them at
// once and then check the server for changes. The sign-in page clears them.
const savedCopies='ffm-campaign-saved-v1';
async function savedRead(path){try{const hit=await (await caches.open(savedCopies)).match(path);return hit?await hit.json():null;}catch{return null;}}
function savedWrite(path,data){try{caches.open(savedCopies).then(store=>store.put(path,new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}}))).catch(()=>{});}catch{}}
async function load(path){const data=await api(path);savedWrite(path,data);return data;}
function remote(path){const fresh=load(path);fresh.catch(()=>{});return {saved:savedRead(path),fresh};}
// campaign-calc.js is the server's own calculation. Once it has the catalog and channel
// history, edits recalculate here; until then, and if it ever fails, the server does it.
let calculator=null;
function useCalculator(history){
 try{window.FinalForeCampaign.load(catalog,history);calculator=window.FinalForeCampaign;}catch{calculator=null;}
}
async function preview(details){
 if(calculator){
  let local=null;try{local=calculator.preview(details,catalog.clients);}catch{}
  if(local){if(local.ok)return local.result;throw Error(local.message);}
 }
 return api('/api/campaign/preview',details);
}
function message(value){$('message').textContent=value;$('message').hidden=!value;}
function status(value){$('save-status').textContent=value;}
function planUrl(id){
 const params=new URLSearchParams({workflow,plan:'1'});if(id)params.set('id',id);
 return '/campaign.html?'+params;
}
function buttons(){
 $('save-campaign').disabled=saving||!valid||!!invalidInputs.size||!dirty;
 $('new-campaign').disabled=saving;
 $('campaign-main').inert=false;
 if(draft){
  $('plan-title').textContent=draft.name||'New campaign';
  $('campaign-plan').href=planUrl(draft.id);
  $('campaign-orders').href=ordersUrl()+'&workbook=1';
  $('campaign-calendar').href=calendarUrl();
  $('campaign-checklist').hidden=!draft.id;
  $('campaign-checklist').href=checklistUrl();
  for(const [id,path] of [['campaign-negotiations','negotiations'],['campaign-frankie','ask-frankie']]){
   const link=$(id);link.hidden=!draft.id;
   link.href=campaignToolUrl(path);
  }
  regionalActions();
  $('order-list').href=ordersUrl();$('order-history').href=ordersUrl(null,'historical');
  document.querySelectorAll('a.market-order').forEach(link=>{link.href=ordersUrl(link.closest('[data-market]').dataset.market);});
 }
}
function campaignScope(){
 const params=new URLSearchParams({clientId:draft.clientId==='weed-man'?'epic3':draft.clientId,year:String(draft.year),workflow});
 if(draft.id)params.set('campaignId',draft.id);
 return params;
}
function campaignToolUrl(path,region){
 const params=new URLSearchParams({campaignId:draft.id||''});
 if(region)params.set('region',region==='unassigned'?'Unassigned':region);
 return '/campaign/'+path+'?'+params;
}
function regionalActions(){
 const region=$('region-filter').value;
 const visible=Boolean(draft?.id&&region&&draft.markets.some(row=>(row.region||'unassigned')===region));
 $('regional-actions').hidden=!visible;
 if(visible){
  const label=region==='unassigned'?'Unassigned':region;
  $('region-negotiations').href=campaignToolUrl('negotiations',region);
  $('region-negotiations').textContent=label+' negotiations';
  $('region-frankie').href=campaignToolUrl('ask-frankie',region);
  $('region-frankie').textContent='Ask Frankie about '+label;
 }
}
function calendarUrl(){return '/campaign/calendar?'+campaignScope();}
function checklistUrl(){return '/campaign/checklist?'+campaignScope();}
function ordersUrl(marketId,view){
 const params=campaignScope();
 if(marketId)params.set('marketId',marketId);
 if(view)params.set('view',view);
 if(marketId)params.set('workbook','1');
 return '/campaign/orders?'+params;
}
function rememberCampaign(id){try{localStorage.setItem(activeCampaignKey,id||'new');}catch{}}
function recoveryKey(id){return recoveryPrefix+(id||'new.broadcast');}
function pendingEditor(){
 const input=document.activeElement;if(!input||!('value' in input)||!input.dataset.userEdited)return null;
 const settings={'campaign-name':'name','campaign-year':'year','campaign-budget':'budget','campaign-start':'start','campaign-end':'end'};
 if(settings[input.id])return {kind:'setting',key:settings[input.id],inputKey:inputKey(input),value:input.value};
 const market=input.closest('[data-market]');
 if(market&&input.dataset.key)return {kind:'market',marketId:market.dataset.market,key:input.dataset.key,inputKey:inputKey(input),value:input.value};
 if(input.closest('#regions'))return {kind:'region',region:input.closest('section').querySelector('strong').textContent,key:input.getAttribute('aria-label').endsWith(' start')?'start':'end',inputKey:inputKey(input),value:input.value};
 return null;
}
function applyPendingEditor(edit){
 if(!edit)return;
 try{
  const value=edit.key==='budget'||edit.key==='override'?readMoney(edit.value):edit.key==='year'?Number(edit.value):edit.value;
  if(edit.kind==='setting')draft[edit.key]=value;
  else if(edit.kind==='region'){draft.regions[edit.region]??={start:'',end:''};draft.regions[edit.region][edit.key]=value;}
  else{
   const market=draft.markets.find(m=>m.marketId===edit.marketId);if(!market)return;
   market[edit.key]=value;
  }
  invalidInputs.delete(edit.inputKey);
 }catch(error){invalidInputs.set(edit.inputKey,edit.value);throw error;}
}
function cacheRecovery(){
 if(!draft||!dirty)return true;
 try{
  localStorage.setItem(recoveryKey(draft.id),JSON.stringify({details:draft,base:view.details,pending:pendingEditor(),invalid:[...invalidInputs],updatedAt:Date.now()}));
  rememberCampaign(draft.id);recoveryAvailable=true;return true;
 }catch{recoveryAvailable=false;return false;}
}
function readRecovery(id){try{return JSON.parse(localStorage.getItem(recoveryKey(id))||'null');}catch{return null;}}
function removeRecovery(id){try{localStorage.removeItem(recoveryKey(id));}catch{}}
function cacheCampaignView(){
 if(!draft)return;
 try{localStorage.setItem('ffm.campaign.view.v1.'+(draft.id||'new'),JSON.stringify({search:$('market-search').value,region:$('region-filter').value}));}catch{}
}
function restoreCampaignView(fresh=false){
 let saved=null;try{if(!fresh)saved=JSON.parse(localStorage.getItem('ffm.campaign.view.v1.'+(draft.id||'new'))||'null');}catch{}
 $('market-search').value=saved?.search||'';$('region-filter').value=saved?.region||'';regionalActions();renderRows();
}
function queueAutosave(){clearTimeout(autosaveTimer);autosaveTimer=setTimeout(()=>saveCampaign(),700);}
function markDirty(){dirty=true;editVersion++;status('Saving…');buttons();queueMicrotask(cacheRecovery);queueAutosave();}
function readMoney(value){
 const cleaned=value.trim().replaceAll('$','').replaceAll(',','');
 if(!cleaned)return null;
 if(!/^\d+(?:\.\d{0,2})?$/.test(cleaned))throw Error('Enter a nonnegative dollar amount with at most two decimal places.');
 const [whole,fraction='']=cleaned.split('.');const result=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 if(!Number.isSafeInteger(result)||result>100000000000)throw Error('Enter a smaller dollar amount.');return result;
}
function inputError(input,error){invalidInputs.set(inputKey(input),input.value);input.setAttribute('aria-invalid','true');message(error.message);markDirty();}
function clearInputError(input){invalidInputs.delete(inputKey(input));input.removeAttribute('aria-invalid');}
async function withBroadcastBudget(result,cached=false){
 const {clientId,year}=result.details;
 const scope=new URLSearchParams({view:'campaign-budget',clientId,year:String(year)}).toString();
 const path='/api/orders?'+scope;
 if(scope!==broadcastScope||!broadcastBudget){
  broadcastScope=scope;
  const pending=load(path);
  broadcastBudget=pending;
  pending.catch(()=>{if(broadcastBudget===pending)broadcastBudget=null;});
 }
 const fresh=broadcastBudget;
 const budget=(cached?await savedRead(path):null)??await fresh;
 const rows=result.rows.map(row=>{
  const {actual,broadcast,digital,placements}=budget.markets[row.marketId]??{};
  const allocation=row.override;
  return {...row,actual,broadcast,digital,weatherReserve:row.channels?.r3??null,placements,allocation};
 });
 const byMarket=new Map(rows.map(row=>[row.marketId,row]));
 for(const row of rows){
  const owner=byMarket.get(row.sharedBudgetMarketId);
  if(!owner)continue;
  row.budgetOwner=owner.name;
  (owner.sharedMarketNames??=[]).push(row.name);
 }
 const sum=key=>rows.reduce((total,row)=>total+(row[key]??0),0);
 const proposed=result.details.budget??(rows.some(row=>row.allocation!=null)?sum('allocation'):null);
 const media=Object.fromEntries(['broadcast','weatherReserve','digital'].map(key=>[key,rows.some(row=>row[key]!=null)?sum(key):null]));
 return {...result,rows,proposed,actual:sum('actual'),media,allocated:sum('allocation'),remaining:proposed===null?null:proposed-sum('allocation')};
}
async function calculatePreview(rebuild=false){
 const token=++sequence;pending=true;buttons();
 try{
  const result=await withBroadcastBudget(await preview(draft));
  if(token!==sequence)return;
  draft.markets=result.details.markets;
  view=result;valid=true;if(!invalidInputs.size)message('');
  if(rebuild)renderRows();else updateRows();
  renderSummary();
 }catch(error){if(token!==sequence)return;valid=false;message(error.message);}
 finally{if(token===sequence){pending=false;buttons();}}
}
function recalculate(rebuild=false){lastRecalculation=calculatePreview(rebuild);return lastRecalculation;}
function selectOptions(select,values,emptyLabel){
 select.replaceChildren();if(emptyLabel!==undefined){const o=make('option',emptyLabel);o.value='';select.append(o);}
 for(const value of values){const o=make('option',value);o.value=value;select.append(o);}
}
function settings(){
 const clientId=draft.clientId==='weed-man'?'epic3':draft.clientId;
 $('client').replaceChildren();for(const c of catalog.clients.filter(c=>c.active||c.id===clientId))$('client').append(new Option(c.name+(c.active?'':' (inactive)'),c.id));$('client').value=clientId;
 $('client-brand').value=catalog.clients.find(c=>c.id===clientId)?.brand||'';
 $('campaign-name').value=draft.name;$('campaign-year').value=draft.year;$('campaign-budget').value=currency(view.proposed);
 $('campaign-start').value=draft.start;$('campaign-end').value=draft.end;
 $('regions').replaceChildren();
 for(const region of catalog.regions){
  const section=make('section');section.append(make('strong',region));
  for(const key of ['start','end']){
   const label=make('label',key==='start'?'Start':'End');const input=make('input');input.type='date';input.value=draft.regions[region]?.[key]||'';
   input.setAttribute('aria-label',`${region} ${key}`);
   input.addEventListener('input',markDirty);
   input.addEventListener('change',()=>{draft.regions[region]??={start:'',end:''};draft.regions[region][key]=input.value;markDirty();recalculate();});
   label.append(input);section.append(label);
  }
  const source=catalog.markets.find(m=>m.region===region&&m.referenceStart);
  if(source)section.append(make('small',`2026 reference: ${dateText(source.referenceStart)}–${dateText(source.referenceEnd)}`));
  $('regions').append(section);
 }
}
function renderSummary(){
 $('market-count').textContent=draft.markets.length;$('allocated').textContent=currency(view.allocated);
 $('remaining').textContent=view.remaining==null?'Not set':currency(Math.abs(view.remaining));
 $('remaining-wrap').firstChild.textContent=view.remaining<0?'Over budget ':'Unassigned ';
 $('remaining-wrap').classList.toggle('over',view.remaining<0);
 $('counts').textContent=`${draft.markets.length} markets`;
 $('campaign-actual').textContent=currency(view.actual);
 $('campaign-broadcast-actual').textContent=currency(view.media.broadcast)||'—';
 $('campaign-digital-actual').textContent=currency(view.media.digital)||'—';
 const weatherReserve=view.details.weatherReserve??view.media.weatherReserve;
 $('campaign-weather-reserve').textContent=currency(weatherReserve)||'—';
 $('campaign-media-available').hidden=weatherReserve==null||view.proposed==null;
 $('campaign-media-available-total').textContent=currency(view.proposed-(weatherReserve??0));
 $('campaign-market-weather').hidden=view.media.weatherReserve==null||view.media.weatherReserve===weatherReserve;
 $('campaign-market-weather-total').textContent=currency(view.media.weatherReserve);
 const missing=view.rows.filter(row=>row.allocation==null&&!row.budgetOwner).length;
 $('incomplete').textContent=missing?`${missing} ${missing===1?'market needs':'markets need'} a budget`:'';
 if(document.activeElement!==$('campaign-budget')&&!invalidInputs.has('campaign-budget'))$('campaign-budget').value=currency(view.proposed);
}
function field(row,key,label,type='text'){
 const input=make('input','','inline-input');input.type=type;input.dataset.key=key;input.setAttribute('aria-label',`${row.name} ${label}`);
 if(type==='date')input.value=row[key]||'';
 else{input.inputMode='decimal';input.value=currency(row.allocation);input.dataset.displayed=input.value;}
 if(invalidInputs.has(inputKey(input))){input.value=invalidInputs.get(inputKey(input));input.setAttribute('aria-invalid','true');}
 input.addEventListener('input',markDirty);
 input.addEventListener('keydown',event=>{
  if(event.key==='Enter'){event.preventDefault();input.blur();}
  if(event.key==='Escape'){
   const stored=view.rows.find(r=>r.marketId===row.marketId);input.value=key==='override'?currency(stored.allocation):stored[key];
   clearInputError(input);input.blur();buttons();
  }
 });
 const commit=()=>{
  const target=draft.markets.find(r=>r.marketId===row.marketId);
  try{
   if(key==='override'){
    if(input.value===input.dataset.displayed)return;
    target.override=readMoney(input.value);
    input.value=currency(target.override);input.dataset.displayed=input.value;
   }else target[key]=input.value;
   clearInputError(input);markDirty();recalculate();
  }catch(error){inputError(input,error);}
 };
 input.addEventListener('change',commit);
 input.addEventListener('blur',()=>{
  if(key==='override')commit();
 });
 return input;
}
function rowMatches(row){const q=$('market-search').value.trim().toLowerCase(),region=$('region-filter').value;return (!q||row.name.toLowerCase().includes(q))&&(!region||(region==='unassigned'?!row.region:row.region===region));}
function renderRows(){
 const body=$('market-rows');body.replaceChildren();const rows=view.rows.filter(rowMatches);
 const assigned=new Set(catalog.clients.find(c=>c.id===$('client').value)?.marketIds||[]);
 for(const row of rows){
  const tr=make('tr');tr.dataset.market=row.marketId;
  tr.setAttribute('role','row');
  const cell=(label,cls='')=>{const td=make('td','',cls);td.dataset.label=label;
   td.setAttribute('role','cell');
   tr.append(td);return td;};
  const market=cell('Market');
  if(assigned.has(row.marketId)){
   const link=make('a',row.name,'market-order');
   link.href=ordersUrl(row.marketId);
   link.setAttribute('aria-label','Open '+row.name+' market');
   market.append(link);
  }else market.append(make('span',row.name));
  market.append(make('small',placementCount(row),'market-placement-count'));
  const region=make('select','','inline-input');selectOptions(region,catalog.regions,'');region.value=row.region;region.setAttribute('aria-label',row.name+' region');
  region.addEventListener('change',()=>{draft.markets.find(r=>r.marketId===row.marketId).region=region.value;markDirty();recalculate();});cell('Region').append(region);
  cell('Start').append(field(row,'start','start','date'));cell('End').append(field(row,'end','end','date'));
  cell('Broadcast','number market-broadcast').textContent=currency(row.broadcast)||'—';
  cell('Weather reserve','number market-weather').textContent=currency(row.weatherReserve)||'—';
  cell('Digital','number market-digital').textContent=currency(row.digital)||'—';
  const amount=make('div','','amount-cell');
  if(!row.budgetOwner)amount.append(field(row,'override','proposed budget'));
  budgetFlag(amount,row);
  cell('Proposed','number market-proposed').append(amount);
  cell('Actual','number share').textContent=currency(row.actual);
  body.append(tr);
 }
 $('empty-filter').hidden=!!rows.length;$('visible-count').textContent=rows.length===view.rows.length?'':`${rows.length} of ${view.rows.length} markets · totals include all`;
}
function budgetFlag(container,row){
 const previous=container.querySelector('.market-budget-note');
 const note=row.budgetOwner?'Shared with '+row.budgetOwner:row.allocation==null?'Missing budget':
  row.sharedMarketNames?.length?'Includes '+row.sharedMarketNames.join(', '):'';
 if(!note){previous?.remove();return;}
 const label=previous??make('small','','market-budget-note');
 label.textContent=note;
 label.classList.toggle('market-budget-missing',row.allocation==null&&!row.budgetOwner);
 if(!previous)container.append(label);
}
const placementCount=row=>row.placements?`${row.placements} ${row.placements===1?'placement':'placements'}`:
 row.actual==null?'No saved order':'Draft · no placements';
function updateRows(){
 for(const row of view.rows){
  const tr=[...$('market-rows').children].find(n=>n.dataset.market===row.marketId);if(!tr)continue;
  for(const input of tr.querySelectorAll('input')){
   if(input===document.activeElement||invalidInputs.has(inputKey(input)))continue;
   input.value=input.dataset.key==='override'?currency(row.allocation):row[input.dataset.key]||'';input.dataset.displayed=input.value;
  }
  tr.querySelector('.share').textContent=currency(row.actual);
  tr.querySelector('.market-broadcast').textContent=currency(row.broadcast)||'—';
  tr.querySelector('.market-weather').textContent=currency(row.weatherReserve)||'—';
  tr.querySelector('.market-digital').textContent=currency(row.digital)||'—';
  budgetFlag(tr.querySelector('.amount-cell'),row);
  tr.querySelector('.market-placement-count').textContent=placementCount(row);
 }
}
function adopt(result){
 clearTimeout(autosaveTimer);
 sequence++;pending=false;view=result;draft=clone(result.details);dirty=false;valid=true;invalidInputs.clear();
 settings();renderSummary();renderRows();message('');status(draft.id?'Saved locally':'New campaign');buttons();

 rememberCampaign(draft.id);
}
async function openCampaign(id,{loaded=null,cached=false}={}){
 const recovery=readRecovery(id);
 const path='/api/campaign?id='+encodeURIComponent(id);
 const result=loaded||(cached?await savedRead(path):null)||await load(path);
 if(result.details.id!==id||result.details.workflow!==workflow)throw Error('This plan is unavailable. Return to All campaigns.');
 adopt(await withBroadcastBudget(result,cached));
 if(recovery?.details){
  draft=clone(recovery.details);invalidInputs=new Map(recovery.invalid||[]);
  try{applyPendingEditor(recovery.pending);}catch{}
  try{view=await withBroadcastBudget(await preview(draft));valid=true;}
  catch(error){valid=false;message(error.message);if(recovery.base)try{view=await withBroadcastBudget(await preview(recovery.base));}catch{}}
  dirty=true;editVersion++;settings();renderRows();renderSummary();status('Recovered changes');buttons();
  if(recovery.pending&&invalidInputs.has(recovery.pending.inputKey)){
   const input=[...document.querySelectorAll('input')].find(e=>inputKey(e)===recovery.pending.inputKey);
   if(input){input.value=recovery.pending.value;input.setAttribute('aria-invalid','true');}
  }
  cacheRecovery();if(valid&&!invalidInputs.size)queueAutosave();
 }
 restoreCampaignView(false);
 history.replaceState(null,'',planUrl(id));
}
async function saveCampaign(){
 clearTimeout(autosaveTimer);
 if(saveTask)return saveTask;
 if(!dirty)return true;
 try{applyPendingEditor(pendingEditor());}catch(error){message(error.message);status('Check amount');cacheRecovery();buttons();return false;}
 if(!valid||invalidInputs.size){status('Changes kept on this computer');cacheRecovery();return false;}
 const submitted=clone(draft),version=editVersion,oldId=draft.id;
 submitted.budget??=view.proposed;
 const rows=new Map(view.rows.map(row=>[row.marketId,row]));
 for(const item of submitted.markets)item.override??=rows.get(item.marketId)?.allocation??null;
 cacheRecovery();saving=true;status('Saving…');buttons();
 saveTask=(async()=>{
  try{
   const stored=await api('/api/campaign',submitted);savedWrite('/api/campaign?id='+encodeURIComponent(stored.details.id),stored);
   const result=await withBroadcastBudget(stored);
   draft.id=result.details.id;draft.revision=result.details.revision;draft.channelVersion=result.details.channelVersion;
   rememberCampaign(draft.id);cacheCampaignView();history.replaceState(null,'',planUrl(draft.id));
   if(version===editVersion){
    sequence++;pending=false;view=result;draft=clone(result.details);dirty=false;
    for(const input of document.querySelectorAll('input'))delete input.dataset.userEdited;
    removeRecovery(oldId);removeRecovery(draft.id);updateRows();renderSummary();message('');status('Saved locally');
   }else{if(oldId!==draft.id)removeRecovery(oldId);cacheRecovery();status('Saving…');}
   return true;
  }catch(error){message(error.message+' Your changes are kept on this computer.');status('Not saved to database');cacheRecovery();return false;}
  finally{saving=false;saveTask=null;buttons();if(dirty&&version!==editVersion&&valid&&!invalidInputs.size)queueAutosave();}
 })();
 return saveTask;
}
async function flushCampaign(){
 if(document.activeElement?.matches('input,select'))document.activeElement.blur();
 await lastRecalculation;
 if(saveTask)await saveTask;
 return saveCampaign();
}
document.addEventListener('input',event=>{if(event.target.matches('input'))event.target.dataset.userEdited='true';},true);
$('campaign-settings').addEventListener('submit',event=>event.preventDefault());
$('client').addEventListener('change',()=>{
 const client=catalog.clients.find(c=>c.id===$('client').value);if(!client)return;
 const oldId=draft.clientId==='weed-man'?'epic3':draft.clientId;
 if(draft.markets.length&&!confirm('Change the campaign client and load its market targets?')){$('client').value=oldId;return;}
 draft.clientId=client.id;draft.clientName=client.name;draft.brand=client.brand;$('client-brand').value=client.brand;
 draft.markets=[];draft.budget=null;
 markDirty();recalculate(true);
});
for(const [id,key] of [['campaign-name','name'],['campaign-year','year'],['campaign-budget','budget'],['campaign-start','start'],['campaign-end','end']]){
 const input=$(id);input.addEventListener('input',()=>{if(key==='name')draft.name=input.value;markDirty();});
 const commit=()=>{try{
  const oldYear=draft.year;const value=key==='budget'?readMoney(input.value):key==='year'?Number(input.value):input.value;
  const changed=draft[key]!==value;draft[key]=value;
  if(key==='budget')input.value=currency(value);
  if(key==='year'&&draft.name===`Weed Man ${oldYear}`){draft.name=`Weed Man ${draft.year}`;$('campaign-name').value=draft.name;}
  clearInputError(input);if(changed){markDirty();recalculate();}else buttons();
 }catch(error){inputError(input,error);}};
 input.addEventListener('change',commit);
 if(key==='budget')input.addEventListener('blur',commit);
}
$('market-search').addEventListener('input',()=>{renderRows();cacheCampaignView();});$('region-filter').addEventListener('change',()=>{renderRows();regionalActions();cacheCampaignView();});
$('new-campaign').addEventListener('click',async()=>{
 if(await flushCampaign())location.assign('/campaigns?create=1');
});
$('all-campaigns').addEventListener('click',followCampaignLink);
$('save-campaign').addEventListener('click',flushCampaign);
async function followCampaignLink(event){
 const link=event.target.closest('a');if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const marketId=link.classList.contains('market-order')?link.closest('[data-market]').dataset.market:null;
 event.preventDefault();cacheCampaignView();await flushCampaign();
 if(dirty&&!cacheRecovery()){message('Unable to save this draft. Keep this page open and try Save draft again.');return;}
 location.href=!draft?link.href:marketId?ordersUrl(marketId):link.id==='campaign-calendar'?calendarUrl():
  link.id==='campaign-checklist'?checklistUrl():link.id==='order-list'?ordersUrl():link.id==='order-history'?ordersUrl(null,'historical'):link.href;
}
document.querySelector('.workbook-nav').addEventListener('click',followCampaignLink);
$('campaign-plan').addEventListener('click',event=>event.preventDefault());
$('campaign-orders').addEventListener('click',followCampaignLink);
$('campaign-calendar').addEventListener('click',followCampaignLink);
$('campaign-checklist').addEventListener('click',followCampaignLink);
$('campaign-order-links').addEventListener('click',followCampaignLink);
$('market-rows').addEventListener('click',event=>{
 if(event.target.closest('a.market-order'))void followCampaignLink(event);
});
window.addEventListener('beforeunload',event=>{cacheCampaignView();if(dirty&&!cacheRecovery()){event.preventDefault();event.returnValue='';}});
window.addEventListener('pageshow',event=>{if(event.persisted&&draft){broadcastBudget=null;void recalculate();}});
async function initialize(){
 const params=new URLSearchParams(location.search),requested=params.get('id');
 $('loading').textContent='Loading campaign…';$('loading').hidden=false;
 try{
  // Each answer is read twice: the copy saved on this computer, then the server.
  if(!requested){location.replace('/campaigns');return;}
  const catalogData=remote('/api/campaign/catalog'),historyData=remote('/api/campaign/history');
  const campaign=remote('/api/campaign?id='+encodeURIComponent(requested));
  const main=$('campaign-main');
  let history=null;
  const calculate=value=>{if(value)history=value;if(catalog&&history)useCalculator(history);};
  const show=async(data,loaded,cached=false)=>{
   catalog=data.catalog;calculate();
   const id=requested;
   await openCampaign(id,{loaded,cached});
   main.hidden=false;$('campaign-actions').hidden=false;$('campaign-order-links').hidden=false;$('loading').hidden=true;
   return id;
  };
  const text=value=>JSON.stringify(value??null);
  const [savedCatalog,savedCampaign,savedHistory]=await Promise.all([catalogData.saved,campaign.saved,historyData.saved]);
  let shown=null;
  if(savedCatalog&&savedCampaign){
   calculate(savedHistory);
   try{shown={id:await show(savedCatalog,savedCampaign,true)};}catch{}
  }
  historyData.fresh.then(calculate,()=>{});
  let fresh;
  try{fresh=await Promise.all([catalogData.fresh,campaign.fresh]);}
  catch(error){
   if(!shown)throw error;
   // fetch rejects with a TypeError when the server cannot be reached at all.
   message((error instanceof TypeError?'Final Fore could not be reached.':error.message)+' Showing the copy kept on this computer.');status('Offline copy');return;
  }
  const [freshCatalog,freshCampaign]=fresh;
  if(!shown){await show(freshCatalog,freshCampaign);return;}
  // The saved copy is already on screen. Replace it only where the server differs,
  // and never underneath edits in progress.
  const current=(draft?.id||'')===shown.id;
  const catalogChanged=text(freshCatalog)!==text(savedCatalog);
  const campaignChanged=text(freshCampaign)!==text(savedCampaign);
  if(!catalogChanged&&!campaignChanged)return;
  if(current&&!dirty&&!saving){await show(freshCatalog,freshCampaign);return;}
  catalog=freshCatalog.catalog;calculate();
  if(current&&campaignChanged&&freshCampaign?.details.revision!==draft.revision)message('This campaign changed in another window. Reopen it before saving.');
 }catch(error){$('loading').textContent=error.message;status('Unable to load');}
}
initialize();

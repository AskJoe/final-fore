// A single writer per market order or quote. Keep edits made during an in-flight save.
const saveJobs=new Map();
const scheduleKey=m=>'order:'+m.id;
function showSaveState(){
 const el=$('#saveState');
 if(!el)return;
 const failed=[...saveJobs.values()].find(j=>j.error);
 el.hidden=false;
 el.classList.toggle('failed',!!failed);
 el.querySelector('span').textContent=failed?failed.label+' not saved. '+failed.error:
  saveJobs.size?'Saving changes…':'Changes saved';
 el.querySelector('button').hidden=!failed;
}
function queueWrite(key,label,write,delay=500){
 let job=saveJobs.get(key);
 if(!job){job={key,label};saveJobs.set(key,job)}
 clearTimeout(job.timer);
 job.next=write;job.error='';
 job.timer=setTimeout(()=>flushJob(job),delay);
 showSaveState();
}
async function flushJob(job){
 if(job.running||!job.next||job.error)return;
 clearTimeout(job.timer);
 const current=job.next;
 job.next=null;job.running=true;
 try{await current()}
 catch(error){
  if(!job.next){job.next=current;job.error=error.message||'Keep this tab open.'}
 }finally{
  job.running=false;
  if(!job.next)saveJobs.delete(job.key);
  else if(!job.error)void flushJob(job);
  showSaveState();
 }
}
function flushWrites(retry=false){
 for(const job of saveJobs.values()){
  if(retry)job.error='';
  void flushJob(job);
 }
 if(saveJobs.size)showSaveState();
}
function queueSchedule(m){
 if(!m.ready||orderLocked(m))return;
 queueWrite(scheduleKey(m),m.title+' order',async()=>{
  if(!orderDirty(m))return;
  if(!m.orderId||m.ambiguous||orderLocked(m))throw Error('Review the order in Make order.');
  const rows=scheduleRows(m);
  const snapshot={rows,weeks:rows.map(r=>line(r).weeks.slice()),flights:rows.map(r=>line(r).flight),changes:m.changes};
  const result=await requestChange(m,{action:'save',...captureOrder(m)});
  if(result.placements?.length!==rows.length||
    (result.revision!==m.revision&&result.revision!==m.revision+1))
   throw Error('Unexpected save response. Keep this tab open.');
  applySaved(m,result,snapshot);
  if(phase===2&&focusMarket===m.id)orderControls(m);
 });
}
function workId(r,kind){return JSON.stringify([kind,r.m.id,r.key])}
function queueWork(r,kind,value){
 if(!r.key)return;
 const isPick=kind==='consider',field=isPick?'checkVersion':'draftVersion';
 const key=workId(r,kind);
 queueWrite(key,r.m.title+(isPick?' selection':' private draft'),async()=>{
  if(!isPick&&!value&&!r[field])return;
  const result=await sendRequest('/campaign/region?'+new URLSearchParams({campaignId:boot.id,work:1}),
   {market:r.m.id,key:r.key,version:r[field]||0,kind,...(isPick?{checked:value}:{draft:value})});
  r[field]=result.version;
 },isPick?100:500);
}
function setConsidered(r,on){
 if(considered.has(r.id)===on&&(r.checkVersion||!on))return;
 if(on)considered.add(r.id);else considered.delete(r.id);
 if(!r.planning&&offersFor(r.m).includes(r))queueWork(r,'consider',on);
}
function cacheNegotiation(r){
 const source=noteSource(r),draft=drafts[r.id];
 queueWork(source,'draft',draft?{value:draft.value,note:draft.note,rateEdited:!!draft.rateEdited,
  baseVersion:records[source.id]?.version??0}:null);
}
function loadWork(m,work){
 const checks=new Map(),edits=new Map();
 for(const row of work)(row.checked==null?edits:checks).set(row.quote_key,row);
 m.work={checks,edits};
 m.pendingChecks??=new Set();
 for(const [key,row] of checks){
  const id=JSON.stringify([m.id,key]);
  if(row.checked)m.pendingChecks.add(id);else m.pendingChecks.delete(id);
 }
}
function restoreWork(m){
 for(const r of offersFor(m)){
  const check=m.work.checks.get(r.key),edit=m.work.edits.get(r.key);
  r.checkVersion=check?.version||0;r.draftVersion=edit?.version||0;
  if(check?.checked===false)considered.delete(r.id);
  if(edit?.draft&&edit.draft.baseVersion===(records[r.id]?.version??0))drafts[r.id]=edit.draft;
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushWrites()});
window.addEventListener('online',()=>flushWrites(true));

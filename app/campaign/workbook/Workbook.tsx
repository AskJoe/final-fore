'use client';
import {frankieHref} from '@/lib/order-assistant/campaign-scope';
import CampaignHeader from '@/app/campaign/CampaignHeader';
import {useCallback,useEffect,useState,useMemo,useRef,Fragment,type ReactNode} from 'react';
import {type Market,type Edit,type Edits,duplicate,linesFor,validate,media,money} from './model';
import AddPlacement from './AddPlacement';
import MarketNavigation from './MarketNavigation';
import HeatMap from './HeatMap';
import WorkingOrder from './WorkingOrder';
import OrderPaneHeader from './OrderPaneHeader';
import RegionsSheet,{type RegionsTab} from './RegionsSheet';
import type {HeatMapDataset} from './view/dataset';
import {spring,type Rating} from './spring';
import {radioMarket,followUp,type Offer} from '@/lib/orders/radio-market';
import {ratings} from './ratings';
import {save,acceptEstimate,saveBroadcastChange} from './actions';
import type {BroadcastChange} from '@/lib/orders/spot-assignments';

const cols=['Vendor','Placement','Gross','Net value','Fee','Order total','Weekly schedule / format','Spots','Rate / spot','Est. impressions','Run days','Flight start','Flight end','Pricing / terms','2027 CPM','vs. 2026 CPM','Need rate / spot','Notes'];
const dollars=(n:number)=>n?money(n):'';
function total(lines:{amount:number}[]){return lines.reduce((s,l)=>s+l.amount,0)}
function sum(ms:Market[],k:'budget'|'reserve'|'available'){return ms.reduce((s,m)=>s+m[k],0)}
function Totals({market,group,items}:{market:Market;group:string;items:ReturnType<typeof linesFor>}){
 const final=group==='Order',source=market.totals[group];
 const sum=(key:'gross'|'fee'|'spots'|'imps')=>items.reduce((n,l)=>n+(l[key]??0),0);
 const original=market.lines.filter(l=>final||l.group===group);
 const changed=market.unified||!source||original.length!==items.length||items.some(l=>l.changed||l.id.startsWith('new-')),known=sum('imps'),pending=items.some(l=>!l.imps);
 const net=items.reduce((n,l)=>n+(market.totals[l.group]?.netOnly&&l.gross?0:l.net),0);
 const impressions=changed?known.toLocaleString('en-US')+(pending?' known + pending':''):source?.imps;
 const cpm=changed?(pending||!known?'Pending':money(Math.round((total(items)-sum('fee'))*1000/known))):source?.cpm;
 return <tr className={final?'wb-final':'wb-total'}><th>{group} total</th><td>{final?'Including fees':''}</td>
 <td>{money(sum('gross'))}</td><td>{money(net)}</td><td>{money(sum('fee'))}</td><td>{money(total(items))}</td>
 <td/><td>{changed?sum('spots')||'':source?.spots}</td><td/><td>{impressions}</td><td colSpan={4}/><td>{cpm}</td><td>{changed?'':source?.vs}</td><td colSpan={2}/></tr>
}

export default function Workbook({live,heatMap,initialMarket,initialTab,initial,initialOrder,campaign,name,year,client,appReserve,children}:{live?:boolean;heatMap?:boolean;initialMarket?:string;initialTab?:RegionsTab;initial:Market[];initialOrder?:HeatMapDataset;campaign:string;name:string;year:number;client:string;appReserve:number;children:ReactNode}){
 const [markets,setMarkets]=useState(initial);
 const [id,setId]=useState(initialMarket??initial[0].id);
 const [draft,setDraft]=useState<Edits|null>(null);
 const [inlineEditing,setInlineEditing]=useState(false);
 const [adding,setAdding]=useState('');
 const [removed,setRemoved]=useState<string[]>([]);
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('');
 const menu=useRef<HTMLDialogElement>(null);
 const [menuOpen,setMenuOpen]=useState(false);
 const [proposed,setProposed]=useState(false);
 const [compare,setCompare]=useState(false);
 const [proposalDirty,setProposalDirty]=useState(false);
 const [regionsMode,setRegionsMode]=useState<RegionsTab|undefined>(initialTab);
 const [checkedCost,setCheckedCost]=useState<{marketKey:string;amount:number;unpriced:boolean}>();
 const m=markets.find(x=>x.id===id)!;
 const marketKey=m.id+':'+m.revision;
 const updateCheckedCost=useCallback((amount:number,unpriced:boolean)=>{
  setCheckedCost(current=>current?.marketKey===marketKey&&current.amount===amount&&current.unpriced===unpriced?current:{marketKey,amount,unpriced});
 },[marketKey]);

 const hasHeatMap=Boolean(heatMap&&live&&m.unified);
 const showEditor=!hasHeatMap||draft!==null;
 const edits=draft??m.edits;
 const hidden=Object.entries(edits).filter(([,edit])=>edit.removed);
 const valid=validate(m,edits);
 const saved=linesFor(m,edits);
 const stations=showEditor&&live&&client==='epic3'?[...new Set(saved.filter(l=>l.group!=='Digital').map(l=>l.placement.match(/^[A-Z0-9]{2,8}\b/)?.[0]||'').filter(Boolean))].sort().join(','):'';
 const [research,setResearch]=useState<{key:string;data:Rating[];offers?:Offer[];error?:boolean}>();
 const key=id+'|'+stations;
 useEffect(()=>{
  if(!stations)return;
  let active=true;
  ratings(id,stations.split(',')).then(data=>{if(active)setResearch({key,...data})},()=>{if(active)setResearch({key,data:[],error:true})});
  return ()=>{active=false};
 },[id,key,stations]);
 const books=research?.key===key?research:undefined;
 const directory=radioMarket(id,year);
 const trends=new Set<string>();
 const proposals:{id:string;placement:string;imps:number;basis:string;hours:string;cpm:string}[]=[];
 const lines=saved.map(l=>{
  if(!live||client!=='epic3'||l.group==='Digital'||!books||books.error)return l;
  const result=spring(books.data,year,l);
  trends.add(result.trend);
  const different=result.imps&&result.imps!==l.imps;
  const basis=result.basis+(result.basis.includes(' · Spring ')?' · provisional':'');
  if(different&&result.imps&&l.group==='Radio'&&l.simple&&l.days==='M-F')
   proposals.push({...result,imps:result.imps,id:l.id,placement:l.placement});
  const note=!result.imps?'No verified book match. Saved values shown.':
   different?'Research estimate only · '+result.imps.toLocaleString('en-US')+' impressions · '+result.cpm+' CPM':'';
  return {...l,terms:[note,l.terms.includes(result.basis)?'':basis,result.hours,l.terms].filter(Boolean).join('\n')};
 });
 async function accept(p:typeof proposals[number]){
  if(busy||draft)return;
  setBusy(true);
  try{
   const result=await acceptEstimate(campaign,m.id,m.revision,p.id,{imps:p.imps,basis:p.basis,hours:p.hours});
   setMarkets(current=>current.map(x=>x.id===m.id?result:x));
   setStatus('Saved and verified radio impressions for '+p.placement);
  }catch{setStatus('Unable to verify this change. Reload the order before continuing.')}
  finally{setBusy(false)}
 }
 const placed=total(lines);
 const totals=useMemo(()=>new Map(markets.map(x=>[x.id,total(linesFor(x,x.edits))])),[markets]);
 const pool=markets.filter(x=>(x.sharedWith??x.id)===(m.sharedWith??m.id));
 const available=sum(pool,'available');
 const left=available-placed-pool.reduce((n,x)=>n+(x===m?0:totals.get(x.id)!),0);
 const campaignPlaced=markets.reduce((s,x)=>s+(x===m?placed:totals.get(x.id)!),0);
 const scope=new URLSearchParams({campaignId:campaign,year:String(year),clientId:client,workflow:'broadcast'});
 useEffect(()=>{
  let selected=new URLSearchParams(window.location.search).get('market');
  try{
   const key='workbook-market:'+campaign;
   if(!selected)selected=sessionStorage.getItem(key);
   if(selected&&initial.some(x=>x.id===selected))sessionStorage.setItem(key,selected);
  }catch{}
  if(initial.some(x=>x.id===selected))setId(selected!);
 },[initial,campaign]);
 useEffect(()=>{
  if(!draft&&!inlineEditing&&!proposalDirty)return;
  const guard=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true};
  window.addEventListener('beforeunload',guard);
  return ()=>window.removeEventListener('beforeunload',guard);
 },[draft,inlineEditing,proposalDirty]);
 function choose(marketId:string){
  if(marketId===id){menu.current?.close();return}
  if(busy||draft||inlineEditing||proposalDirty){setStatus('Save or cancel this edit before switching markets.');return}
  menu.current?.close();
  setAdding('');setProposed(false);setCompare(false);
  try{sessionStorage.setItem('workbook-market:'+campaign,marketId)}catch{}
  setId(marketId);setStatus('');setRemoved([]);
  const u=new URL(location.href);u.searchParams.set('market',marketId);history.replaceState(null,'',u);
  window.scrollTo(0,0);
 }
 function patch(key:string,change:Edit){
  setDraft({...edits,[key]:{...edits[key],...change}});setStatus('');
 }
 function append(edit:Edit,group:string){
  const key='new-'+crypto.randomUUID();
  patch(key,edit);setAdding('');
  setStatus(group+' placement added. Save changes to keep it.');
  requestAnimationFrame(()=>document.getElementById(key)?.scrollIntoView({block:'center',inline:'nearest'}));
 }
 function restore(key:string){
  const next={...edits[key]};delete next.removed;
  setDraft({...edits,[key]:next});setRemoved(removed.filter(k=>k!==key));setStatus('Placement restored.');
 }
 async function commit(){
  if(!draft||!valid)return;
  setBusy(true);
  try{
   const result=await save(campaign,m.id,m.revision,draft);
   if(typeof result==='string'&&result){setStatus(result);return}
   setMarkets(markets.map(x=>x===m?(typeof result==='object'?result:{...m,revision:m.revision+1,edits:draft}):x));
   setRemoved([]);setDraft(null);setStatus(live?'Saved to the market order':m.unified?'Saved to the local market order':'Saved to local Supabase');
  }catch{setStatus('Unable to save. Your edits are still here.')}
  finally{setBusy(false)}
 }
 const savePlacement=useCallback(async(lineId:string,edit:Edit)=>{
  try{
   const result=await save(campaign,m.id,m.revision,{[lineId]:edit});
   if(typeof result==='string')return result||'Unable to verify the saved placement.';
   setMarkets(current=>current.map(market=>market.id===m.id?result:market));
   setInlineEditing(false);setStatus('');
   return null;
  }catch{return 'Unable to save this placement. Your edits are still here.'}
 },[campaign,m]);
 const saveMarketBroadcast=useCallback(async(marketId:string,revision:number,change:BroadcastChange)=>{
  try{
   const result=await saveBroadcastChange(campaign,marketId,revision,change);
   if(typeof result==='string')return result;
   setMarkets(current=>current.map(market=>market.id===marketId?result:market));
   setStatus(change.kind==='negotiation'?'Negotiation saved. Order price unchanged.':change.kind==='rate'?'Verified rate approved and saved.':'Saved to the market order.');
   return null;
  }catch{return 'Unable to save. Check that the order is current and try again.'}
 },[campaign]);
 const saveBroadcast=useCallback((change:BroadcastChange)=>saveMarketBroadcast(m.id,m.revision,change),[saveMarketBroadcast,m]);
 function amountInput(key:string,field:'rate'|'amount',value:number){
  return <input aria-label={(field==='rate'?'Rate':'Total')+' row '+key} type="number" min=".01" step=".01" disabled={busy} defaultValue={(value/100).toFixed(2)} onChange={e=>patch(key,{[field]:e.target.validity.valid?Math.round(+e.target.value*100):0})}/>;
 }
 const sharedMarkets=pool.filter(x=>x!==m).map(x=>x.title).join(', ');
 const menuButton=<button type="button" slot="workbook-menu" className="wb-menu-toggle" aria-label="Menu" title="Menu"
  aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="wb-menu"
  onClick={()=>{menu.current?.showModal();setMenuOpen(true)}}><span aria-hidden="true">☰</span></button>;
 function toggleProposal(open:boolean){
  if(busy||draft||inlineEditing||(!open&&proposalDirty)){
   setStatus('Save or cancel your edits before changing views.');
   return;
  }
  setStatus('');
  setProposed(open);
 }
 function toggleComparison(){
  if(compare&&(busy||draft||inlineEditing)){
   setStatus('Save or cancel your current order edits before leaving comparison.');
   return;
  }
  setStatus('');
  setCompare(value=>!value);
 }
 const actions=<div slot="workbook-market-actions" className="wb-market-actions" aria-label={m.title+' order actions'}>
  {!hasHeatMap&&live&&m.unified&&<button type="button" onClick={()=>toggleProposal(true)}>Frankie’s Proposed Order</button>}
  <a href={frankieHref({campaignId:campaign,marketId:m.id})} target="_blank" rel="noreferrer">Ask Frankie</a>
 </div>;
 const paneBudget={available,otherOrders:available-placed-left,shared:!!sharedMarkets};
 const savedOrderHref='/campaign/orders?'+scope+'&id='+m.order+'&marketId='+m.id;
 const savedPdfHref='/api/orders?view=saved-pdf&id='+encodeURIComponent(m.order)+'&revision='+m.revision;
 const marketCosts=<dl slot="workbook-order-costs" className="wb-market-costs" aria-label={m.title+' market costs'}>
  <div title={sharedMarkets?'Budget shared with '+sharedMarkets:undefined}><dt>{sharedMarkets?'Shared available':'Available'}</dt><dd>{money(available)}</dd></div>
  <div><dt>Placed</dt><dd>{money(placed)}</dd></div>
  <div><dt>{sharedMarkets?'Shared remaining':'Remaining'}</dt><dd className={left?'warn':''}>{money(left)}</dd></div>
  {hasHeatMap&&<div title="Checked placements and draft edits in this browser"><dt>Checked total</dt><dd aria-live="polite">{checkedCost?.marketKey===marketKey?money(checkedCost.amount)+(checkedCost.unpriced?' + TBD':''):'—'}</dd></div>}
 </dl>;
 return <main className="wb" data-region={m.region}>
  <dialog id="wb-menu" className="wb-menu" ref={menu} aria-labelledby="wb-menu-title" onClose={()=>setMenuOpen(false)}
   onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close()}}>
   <div className="wb-menu-content">
    <div className="wb-menu-heading"><h2 id="wb-menu-title">Market orders</h2>
     <button type="button" aria-label="Close menu" onClick={()=>menu.current?.close()}>×</button>
    </div>
    <details className="wb-menu-section">
     <summary>{name}</summary>
     <CampaignHeader title={name} scope={scope} current="orders" local={!live} hideTitle/>
     <section className="wb-summary" aria-label="Campaign totals">
      {([['Campaign budget',sum(markets,'budget')],['Weather held out',sum(markets,'reserve')],['Available for media',sum(markets,'available')],['Placed incl. fees',campaignPlaced],['Remaining',sum(markets,'available')-campaignPlaced]] as const).map(([label,value])=><div key={label}><span>{label}</span><strong className={label==='Remaining'?(value?'warn':'ok'):''}>{money(value)}</strong></div>)}
     </section>
    </details>
    <details className="wb-menu-section"><summary>Main navigation</summary>{children}</details>
    {menuOpen&&status&&<p role="status">{status}</p>}
    <MarketNavigation campaign={campaign} markets={markets} active={m.id} onChoose={choose}/>
   </div>
  </dialog>
  <section id="workbook-order" role="tabpanel" aria-label={m.title}>
  {proposed&&<header className="wb-proposal-header">
   <div>{menuButton}<h2>{m.title}</h2></div>
   <nav aria-label="Order views">
    <button type="button" onClick={()=>toggleProposal(false)}>Order</button>
    <strong aria-current="page">Frankie’s Proposed Order</strong>
   </nav>
   <button type="button" aria-pressed={compare} onClick={toggleComparison}>Compare side by side</button>
  </header>}
  {proposed&&status&&<p role="status">{status}</p>}
  <div className={proposed?'wb-proposal-split'+(compare?' wb-order-comparison':''):''}>
  <div className={proposed?'wb-proposal-pane':''} aria-label={proposed?(compare?'Current order':'Market offers'):undefined}>
  {proposed&&compare&&<OrderPaneHeader title="Current order" revision={'Revision '+m.revision}
    budget={paneBudget} total={placed} unpriced={checkedCost?.marketKey===marketKey&&checkedCost.unpriced}
    actions={<>
      <a href={savedOrderHref}>Open saved order</a>
      <a href={savedPdfHref} aria-label="Download saved PDF" download>Download PDF</a>
      <button type="button" onClick={()=>setRegionsMode('current')}>Spreadsheet view</button>
      {hasHeatMap&&!draft&&<button type="button" disabled={inlineEditing||busy} onClick={()=>setDraft(m.edits)}>Edit current placements</button>}
    </>}/>}
  <div className={proposed?'wb-order-pane-body':undefined}>
  {(!proposed||compare)&&showEditor&&<>
  <div className="wb-head"><div className="wb-market-heading">{!hasHeatMap&&!proposed&&menuButton}<div><h2 id="workbook-market-title">{m.title}</h2><span>{m.flight} · {lines.length} placements · Revision {m.revision}</span></div></div>
   <div className="wb-edit"><span role="status">{!valid?'Check rates, amounts or weekly counts':status}</span>
    {m.unified&&!draft&&<a href={'/campaign/orders?'+scope+'&id='+m.order+'&marketId='+m.id}>Open saved order</a>}
    {live&&m.unified&&!hasHeatMap&&<button type="button" onClick={()=>setRegionsMode('current')}>Spreadsheet view</button>}
    {live&&m.unified&&!draft&&<a href={'/campaign/digital-performance?id='+encodeURIComponent(m.order)+'&back=workbook'}>Digital performance</a>}
    {removed.length>0&&<button disabled={busy} onClick={()=>restore(removed[removed.length-1])}>Undo removal</button>}
    {draft?<><button disabled={busy} onClick={()=>{setDraft(null);setRemoved([]);setStatus('')}}>Cancel</button><button className="primary" disabled={busy||!valid} onClick={commit}>{busy?'Saving…':'Save changes'}</button></>:<button className="primary" onClick={()=>setDraft(m.edits)}>Edit order</button>}
   </div>
  </div>
  {!hasHeatMap&&!proposed&&<>{actions}{marketCosts}</>}
  <div className="wb-split">{media.map(g=>{const n=total(lines.filter(l=>l.group===g));return <div key={g}>{g} <b>{money(n)}</b> <span>{placed?(n/placed*100).toFixed(1):0}%</span></div>})}</div>
  {draft&&<p>Edit highlighted cells. Enter one spot count per week separated by spaces. {m.unified?'Changes save to the same order used by Ask Frankie.':'Changes save only to this local worksheet.'}</p>}
  {hidden.length>0&&<details className="wb-removed"><summary>Removed placements ({hidden.length})</summary>
   {hidden.map(([key,e])=>{
    const item=e.added??m.lines.find(l=>l.id===(e.copy??key));
    return <p key={key}>{item?.vendor} · {item?.placement} <button disabled={busy} onClick={()=>restore(key)}>Restore</button></p>;
   })}
  </details>}
  {adding&&!m.unified&&<AddPlacement market={m} group={adding} scope={scope.toString()} left={left} close={()=>setAdding('')} add={added=>append({added},adding)}/>}
  {live&&client==='epic3'&&<details style={{fontSize:13,margin:'10px 0',lineHeight:1.6}}>
   <summary>Radio research · {directory.summary}</summary>
   <div>{directory.guidance} <a href={directory.source+'#page='+(directory.entries[0]?.page??3)} target="_blank" rel="noreferrer">Nielsen {directory.edition} directory</a></div>
   {directory.status==='multiple'&&<div>Match the station to its own metro. Keep separate audiences.</div>}
   {saved.some(l=>l.group!=='Digital')&&<details><summary>Saved rates, submitted offers and follow-ups</summary>
    {saved.filter(l=>l.group!=='Digital').map(l=><div key={l.id}>
     <strong>{l.placement}</strong> · {l.rate?money(l.rate)+' saved per spot':'See schedule'} · {followUp(l.terms,l.notes||'')}
    </div>)}
    {!!books?.offers?.length&&<div><strong>Radio submissions · verify window and flight before comparing</strong>
     {books.offers.map((o,i)=><div key={i}>{o.station} · {o.slot} · {money(o.rateCents)} · {o.flight} · {o.source} {o.locator}</div>)}</div>}
   </details>}
  </details>}
  {!!stations&&<details style={{fontSize:13,margin:'10px 0',lineHeight:1.55}}>
   <summary>Broadcast estimates · {directory.seasonal?'Seasonal radio · standalone Spring '+(year-1):'March '+(year-1)+' first · standalone Spring if March radio is unavailable'} · A35-64 · Order columns show saved values until edited</summary>
   {saved.some(l=>l.group==='Radio')&&<div>Radio proposals use continuous windows of at least two hours. Keep existing exceptions separate.</div>}
   {stations&&!books?'Reading station books…':books?.error?'Research unavailable. Saved values shown.':[...trends].map(t=><div key={t}>{t}</div>)}
   {!draft&&proposals.map(p=><div key={p.id}><strong>{p.placement}</strong> · {p.basis} · {p.hours} · {p.imps.toLocaleString('en-US')} estimated impressions · {p.cpm} CPM{' '}
    <button disabled={busy} onClick={()=>accept(p)}>Save this estimate</button></div>)}
  </details>}
  <div className="wb-grid"  key={id} tabIndex={0} aria-label="Order worksheet">
   <table><thead><tr>{cols.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>
   {media.map(g=>{
    const group=lines.filter(l=>l.group===g);
    if(!group.length&&!draft)return null;
    return <Fragment key={g}><tr className="wb-group"><th>{g==='Digital'?g:'Broadcast '+g}</th><td>{m.unified?<a href={'/campaign/orders?'+scope+'&id='+m.order+'&marketId='+m.id+'&step='+g.toLowerCase()}>Find placements in Research</a>:<button disabled={busy||!valid} className="wb-add" aria-label={'Add '+g+' placement'} onClick={()=>setAdding(g)}>+ Add placement</button>}</td><td colSpan={16}/></tr>
    {group.map(l=><tr key={l.id} id={l.id.startsWith('new-')?l.id:undefined}>
     <td>{l.vendor}{draft&&<div className="wb-actions">
      {!m.unified&&<button disabled={busy||!valid} aria-label={'Duplicate '+l.placement} onClick={()=>append(duplicate(l.id,edits),g)}>Duplicate</button>}
      <button disabled={busy||!valid} aria-label={'Remove '+l.placement} onClick={()=>{patch(l.id,{removed:true});setRemoved([...removed,l.id]);setStatus(l.placement+' removed · '+money(l.amount)+' released.')}}>Remove</button>
     </div>}</td><td>{l.placement}</td><td>{dollars(l.gross)}</td><td>{dollars(l.net)}</td><td>{dollars(l.fee)}</td>
     <td>{draft&&l.price?amountInput(l.id,'amount',l.amount):money(l.amount)}</td>
     <td>{draft&&l.weeks?<input aria-label={'Weekly spots row '+l.id} disabled={busy} defaultValue={edits[l.id]?.weeks??l.weeks} onChange={e=>patch(l.id,{weeks:e.target.value.trim().replace(/\s+/g,' ')})}/>:l.schedule}</td>
     <td>{l.spots||''}</td><td>{draft&&l.simple?amountInput(l.id,'rate',l.rate):dollars(l.rate)}</td>
     <td>{l.imps?.toLocaleString('en-US')??(l.changed?'Pending':l.impsLabel)}</td>
     <td>{l.days}</td><td>{l.start}</td><td>{l.end}</td><td>{l.link?<a href={l.link} target="_blank" rel="noreferrer">{l.terms}</a>:l.terms}</td>
     <td>{l.cpm}</td><td className={l.vs.startsWith('Higher')?'higher':l.vs.startsWith('Lower')?'lower':''}>{l.vs}</td><td>{l.target}</td>
     <td>{l.changed&&l.notes&&<b>{draft?'Original worksheet notes':'Worksheet notes'}<br/></b>}{draft?<textarea rows={4} disabled={busy} aria-label={'Notes row '+l.id} value={l.notes} onChange={e=>patch(l.id,{notes:e.target.value})}/>:l.notes}</td>
    </tr>)}
    {group.length>0&&<Totals market={m} group={g} items={group}/>}</Fragment>
   })}
   <Totals market={m} group="Order" items={lines}/></tbody></table>
  </div>
  {live?<p>These placements come from saved app orders. The Google Sheet is separate.</p>:<><details><summary>Market rationale and budget · {money(m.budget)} budget · {money(m.reserve)} weather held out</summary>
   <p style={{whiteSpace:'pre-line'}}>{m.summary}</p></details>
  <details><summary>Workbook source and differences</summary>
   <p>This local copy uses the 35 review tabs. The separate campaign plan uses saved app orders. Its weather reserve is {money(appReserve)}. The sheet holds {money(sum(markets,'reserve'))}. Fresno follows the March 8 Mid flight in this view.</p>
   {!m.unified&&<><a href={'/campaign/orders?'+scope+'&id='+m.order+'&marketId='+m.id}>View the separate app order</a> · Ask Frankie uses that saved order. Workbook edits stay here.</>}</details></>}
  </>}
  {hasHeatMap&&(!proposed||!compare||!draft)&&<>
   {!proposed&&status&&<p role="status">{status}</p>}
   <HeatMap key={m.id} campaign={campaign} market={m} initialOrder={initialOrder}
    onSave={savePlacement} onEditing={setInlineEditing} onSelectionTotal={updateCheckedCost}
    onSaveBroadcast={saveBroadcast} onRegionalSave={saveMarketBroadcast} menu={proposed?null:menuButton} costs={proposed?null:marketCosts} actions={proposed?null:actions}
    mode={proposed?(compare?'current':'research'):'normal'}
    proposedTab={!proposed&&<button type="button" slot="workbook-proposed-tab" className="wb-proposed-tab"
      onClick={()=>toggleProposal(true)}>Frankie’s Proposed Order</button>}
    orderLink={proposed?null:<span slot="workbook-order-link" style={{display:'inline-flex',gap:'1em',flexWrap:'wrap'}}>
      <a href={savedOrderHref}>Open saved order</a>
      <a href={savedPdfHref} download>Download saved PDF</a>
      <button type="button" onClick={()=>setRegionsMode('current')}>Spreadsheet view</button>
    </span>}/>
  </>}
  </div>
  </div>
  {proposed&&<section className="wb-proposal-pane" aria-label="Frankie’s proposed order">
   <WorkingOrder key={m.order} market={m} campaign={campaign} year={year} budget={paneBudget} onDirty={setProposalDirty}
    onOpenRegions={()=>setRegionsMode('proposed')}/>
  </section>}
  </div>
  </section>
 {regionsMode&&<RegionsSheet key={m.id} campaign={campaign} name={name} year={year} market={m.id} initialTab={regionsMode}
  onClose={()=>setRegionsMode(undefined)}/>}
 </main>
}

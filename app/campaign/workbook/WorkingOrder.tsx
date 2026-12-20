'use client';

import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import type {DraftNegotiations, WorkingOrder as Draft} from '@/lib/order-assistant/working-order';
import {calculatedOrderCpm, orderLineCharges} from '@/lib/orders/metrics';
import type {OrderDocument,OrderLine} from '@/lib/orders/store';
import {broadcastChangeSchema,canSaveBroadcastSchedule,projectBroadcastSchedule,type BroadcastChange} from '@/lib/orders/spot-assignments';
import type {SavedRationale} from '@/lib/order-assistant/order-rationale';
import type {PriorRate} from '@/lib/orders/prior-broadcast';
import {heatMapDataset,type HeatMapDataset} from './view/dataset';
import OrderRationale from './OrderRationale';
import {mountHeatMap} from './view/inline.generated.mjs';
import {downloadWorkingOrderPdf,importFrankiePlacements,openWorkingOrder,saveWorkingOrder} from './working-order-actions';
import {money,type Market} from './model';

type Reference=Parameters<typeof openWorkingOrder>[0];
type Proposal={ id:string; createdAt:string; sheet:string };
const emptyTerms:DraftNegotiations={};
type PriorHistory=(PriorRate&{media:'TV'|'Radio'})[];
const noop=()=>{};
const decimal=(value:number|null|undefined)=>value==null?'':(value/100).toFixed(2);
const value=(data:FormData,key:string)=>String(data.get(key)??'').trim();
function number(data:FormData,key:string,scale=1) {
  const input=value(data,key);
  return input===''?null:Math.round(Number(input)*scale);
}
function amount(document:OrderDocument) {
  let known=0,unpriced=false;
  for(const line of document.lines) {
    const due=orderLineCharges(line).due;
    if(due===null)unpriced=true;
    else known+=due;
  }
  return {known,unpriced};
}

function editableLine(original:OrderLine,data:FormData,market:string):OrderLine {
  const media=value(data,'media') as OrderLine['media'];
  const digital=media==='Digital';
  const station=value(data,'station'),program=value(data,'program'),format=value(data,'format'),days=value(data,'days');
  const start=value(data,'start'),end=value(data,'end');
  const rate=digital?null:number(data,'rate',100),spots=digital?null:number(data,'quantity');
  const priorWeekly=original.workbook?.weekly??'';
  const enteredWeekly=digital?'':value(data,'weekly').replace(/\s+/g,' ');
  const weekly=enteredWeekly===priorWeekly && spots!==original.quantity?'':enteredWeekly;
  if(weekly && (!/^\d{1,6}( \d{1,6})*$/.test(weekly) || weekly.split(' ').length>53))
    throw Error('Enter up to 53 weekly spot counts separated by spaces.');

  const placementChanged=station!==original.station || program!==original.program ||
    format!==original.format || media!==original.media || days!==original.days;
  const counts=weekly?weekly.split(' ').map(Number):null;
  const quantity=counts?counts.reduce((total,count)=>total+count,0):spots;
  const scheduleChanged=placementChanged || quantity!==original.quantity || start!==original.start ||
    end!==original.end || weekly!==priorWeekly;
  const enteredAmount=number(data,'amount',100);
  const lineAmount=!digital && enteredAmount===original.amount && original.rate!=null && original.quantity!=null &&
    original.rate*original.quantity===original.amount && (rate!==original.rate || quantity!==original.quantity)
    ? null : enteredAmount;
  const fee=digital?number(data,'fee',100):null;
  const noCharge=data.has('noCharge');
  const sameCharge=lineAmount===original.amount && fee===(original.feeBasisPoints??null) && noCharge===original.noCharge;
  const sameRate=rate===original.rate && !placementChanged && start===original.start && end===original.end;
  const currentNotes=original.workbook?.internalNotes??original.notes;
  const notes=String(data.get('notes')??'');
  let impressions=number(data,'impressions');
  if(impressions===original.impressions && placementChanged)impressions=null;
  else if(!digital && impressions===original.impressions && quantity!==original.quantity)
    impressions=original.audience!=null && quantity!=null?original.audience*quantity:null;
  const next:OrderLine={
    ...original,marketId:market,media,station,program,format,days,start,end,rate,quantity,
    amount:lineAmount,feeBasisPoints:fee,noCharge,notes:original.workbook?original.notes:notes,
    impressions,
  };
  if(!sameRate)delete next.rateApproval;
  if(placementChanged){
    delete next.source;
    delete next.audience;
    delete next.cpm;
    delete next.reportedCpm;
  }
  if(!sameCharge || !digital)delete next.inclusiveCapCents;
  if(scheduleChanged){
    delete next.spotAssignments;
    next.weeks=counts?.length??null;
    next.spotsPerDay=null;
    next.spotsPerWeek=counts?.length && counts.every(count=>count===counts[0])?counts[0]:null;
  }
  if(original.workbook || weekly || currentNotes!==notes)next.workbook={
    vendor:'',terms:'',fixedCPM:null,...original.workbook,weekly,internalNotes:notes,
  };
  if(next.workbook && (scheduleChanged || !sameRate || !sameCharge || impressions!==original.impressions))
    delete next.workbook.approved;
  next.calculatedCpm=calculatedOrderCpm(next);
  return next;
}

function blankLine(market:string,document:OrderDocument):OrderLine {
  return {
    id:crypto.randomUUID(),marketId:market,media:'TV',station:'',program:'',format:':30',days:'',
    start:document.start,end:document.end,rate:null,quantity:null,amount:null,impressions:null,noCharge:false,notes:'',
  };
}

export default function WorkingOrder({campaign,market,year,onDirty}: {
  campaign:string; market:Market; year:number; onDirty:(dirty:boolean)=>void;
}) {
  const [draft,setDraft]=useState<Draft|null>(null);
  const [rationaleOpen,setRationaleOpen]=useState(false);
  const [latestRationale,setLatestRationale]=useState<SavedRationale>();
  const [currentDocument,setCurrentDocument]=useState<OrderDocument|null>(null);
  const [document,setDocument]=useState<OrderDocument|null>(null);
  const [terms,setTerms]=useState<DraftNegotiations>(emptyTerms);
  const [history,setHistory]=useState<PriorHistory>([]);
  const [modalOpen,setModalOpen]=useState(false);
  const [pdfBusy,setPdfBusy]=useState(false);
  const [proposals,setProposals]=useState<Proposal[]>([]);
  const [proposal,setProposal]=useState('');
  const [editing,setEditing]=useState<OrderLine|null>(null);
  const [busy,setBusy]=useState(true);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [attempt,setAttempt]=useState(0);
  const reference:Reference=useMemo(()=>({campaign,market:market.id,order:market.order}),[campaign,market.id,market.order]);

  function accept(next:Draft) {
    setDraft(next);
    setDocument(next.document);
    setTerms(next.negotiations??emptyTerms);
    setLatestRationale(next.rationale);
    setEditing(null);
  }

  useEffect(()=>{
    let active=true;
    setBusy(true);
    setError('');
    openWorkingOrder(reference).then(result=>{
      if(!active)return;
      if(!result.value){setError(result.error);return;}
      setDraft(result.value.draft);
      setLatestRationale(result.value.draft.rationale);
      setCurrentDocument(result.value.currentDocument??result.value.draft.document);
      setDocument(result.value.draft.document);
      setTerms(result.value.draft.negotiations??emptyTerms);
      setHistory(result.value.history??[]);
      setProposal('');
      setProposals(result.value.proposals);
    }).catch(()=>{if(active)setError('Unable to open Frankie’s proposed order.');})
      .finally(()=>{if(active)setBusy(false);});
    return ()=>{active=false;};
  },[reference,attempt]);

  async function save() {
    if(!draft || !document || busy)return;
    setBusy(true);setError('');setMessage('');
    try {
      const result=await saveWorkingOrder(reference,{revision:draft.revision,sourceRevision:draft.sourceRevision},document,terms);
      if(result.value){accept(result.value);setMessage('Proposed order saved.');}
      else setError(result.error);
    } catch {setError('Unable to save the proposed order. Your edits are still here.');}
    finally {setBusy(false);}
  }

  async function importProposal() {
    if(!draft || document!==draft.document || terms!==(draft.negotiations??emptyTerms) || !proposal || busy)return;
    setBusy(true);setError('');setMessage('');
    try {
      const result=await importFrankiePlacements(reference,{revision:draft.revision,sourceRevision:draft.sourceRevision},proposal);
      if(result.value){accept(result.value);setProposal('');setMessage('Frankie’s placements are in the proposed order.');}
      else setError(result.error);
    } catch {setError('Unable to bring these placements into the proposed order.');}
    finally {setBusy(false);}
  }

  const dataset=useMemo(()=>document&&draft?heatMapDataset({...document,number:''},{
    market:market.title,marketId:market.id,orderId:market.order,campaign,revision:draft.revision,year,budget:market.available,
    priorRates:{TV:history.filter(line=>line.media==='TV'),Radio:history.filter(line=>line.media==='Radio')},
  }):null,[document,draft,campaign,market.id,market.order,market.title,market.available,year,history]);

  async function downloadPdf() {
    if(!document || pdfBusy)return;
    setPdfBusy(true);setError('');
    try {
      const result=await downloadWorkingOrderPdf(reference,document);
      if(!result.value){setError(result.error);return;}
      const url=URL.createObjectURL(new Blob([result.value],{type:'application/pdf'}));
      const link=window.document.createElement('a');
      link.href=url;link.download=market.title+' - Frankie’s Proposed Order.pdf';
      window.document.body.append(link);link.click();link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),60_000);
    } catch {setError('Unable to download the proposed PDF. Try again.');}
    finally {setPdfBusy(false);}
  }

  const dirty=!!draft&&(document!==draft.document || terms!==(draft.negotiations??emptyTerms));
  useEffect(()=>{onDirty(dirty||modalOpen||!!editing);},[dirty,modalOpen,editing,onDirty]);

  async function showRationale() {
    if(busy)return;
    setBusy(true);setError('');
    try {
      const result=await openWorkingOrder(reference);
      if(result.value){
        const {draft:latest,currentDocument:baseline}=result.value;
        if(!dirty)accept(latest);
        else setLatestRationale(latest.rationale);
        setCurrentDocument(baseline??latest.document);
      }else setError(result.error);
    } catch {setError('Unable to refresh the saved rationale.');}
    finally {setBusy(false);setRationaleOpen(true);}
  }

  if(!document || !draft || !dataset)return <>
    {busy&&<p role="status">Opening proposed order…</p>}
    {error&&<p role="alert">{error} <button type="button" onClick={()=>setAttempt(n=>n+1)}>Retry</button></p>}
  </>;

  const proposed=amount(document);
  const currentCount=market.lines.reduce((total,line)=>total+line.amount,0);
  const difference=proposed.known-currentCount;
  const setNegotiation=(id:string,value:DraftNegotiations[string])=>{
    setTerms(current=>({...current,[id]:value}));
    setMessage('');
  };
  const update=(lines:OrderLine[])=>{
    setDocument({...document,lines});
    setMessage('');
  };
  const changeBroadcast=async(input:BroadcastChange)=>{
    if(busy)return 'Wait for the current draft save to finish.';
    const parsed=broadcastChangeSchema.safeParse(input);
    if(!parsed.success || parsed.data.kind==='add')return 'Check the draft spots or rate.';
    const change=parsed.data;
    const original=document.lines.find(line=>line.id===change.lineId);
    if(!original||!canSaveBroadcastSchedule(original))return 'Enter a rate per spot before scheduling this placement.';
    let next:OrderLine;
    if(change.kind==='schedule'){
      const schedule=projectBroadcastSchedule(original,document,change.spots);
      if(!schedule.line)return schedule.error??'Check the draft schedule.';
      next=schedule.line;
    }else{
      next={...original,rate:change.rate,amount:null};
      delete next.rateApproval;
      next.calculatedCpm=calculatedOrderCpm(next);
      setNegotiation(original.id,{active:false,target:null});
    }
    if(next.workbook){
      next.workbook={...next.workbook};
      delete next.workbook.approved;
    }
    update(document.lines.map(line=>line===original?next:line));
    setModalOpen(false);
    return null;
  };
  const startEdit=(line:OrderLine)=>{
    setEditing(line);
  };
  const closeEdit=()=>{
    setEditing(null);
    setError('');
  };
  const edit=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(!editing)return;
    try {
      const next=editableLine(editing,new FormData(event.currentTarget),market.id);
      if(!next.station&&!next.program)throw Error('Enter a station or placement name.');
      update(document.lines.some(line=>line.id===next.id)?document.lines.map(line=>line.id===next.id?next:line):[...document.lines,next]);
      setEditing(null);setError('');
    } catch(problem){setError(problem instanceof Error?problem.message:'Check this placement.');}
  };

  return <>
    <dl className="wb-proposed-totals">
      <div><dt>Current order</dt><dd>{money(currentCount)}</dd></div>
      <div><dt>Proposed order</dt><dd>{money(proposed.known)}{proposed.unpriced?' + ?':''}</dd></div>
      <div><dt>Difference</dt><dd>{proposed.unpriced?'?':(difference>0?'+':'')+money(difference)}</dd></div>
    </dl>
    <p className="wb-proposed-version">Copied from order revision {draft.sourceRevision}{draft.sourceRevision!==market.revision?' · Current order revision '+market.revision:''}</p>
    <div className="wb-proposed-tools">
      <button type="button" className="wb-rationale-trigger" disabled={busy||modalOpen||!!editing} onClick={()=>void showRationale()}>
        <span aria-hidden="true">ⓘ</span> Why this order
      </button>
      <button type="button" disabled={pdfBusy || !!editing || modalOpen || !document.lines.length} onClick={()=>void downloadPdf()}>
        {pdfBusy?'Preparing PDF…':'Download proposed PDF'}
      </button>
      <button type="button" disabled={busy || !!editing || modalOpen || document.lines.length>=200} onClick={()=>startEdit(blankLine(market.id,document))}>Add placement</button>
      <button type="button" className="primary" disabled={busy || !!editing || modalOpen || !dirty && draft.revision>0} onClick={()=>void save()}>
        {draft.revision>0?'Save proposed order':'Save working copy'}
      </button>
      {dirty&&!editing&&<button type="button" disabled={busy||modalOpen} onClick={()=>{accept(draft);setError('');setMessage('');}}>Discard unsaved edits</button>}
      {!dirty&&!editing&&error&&<button type="button" disabled={busy} onClick={()=>setAttempt(n=>n+1)}>Reload draft</button>}
    </div>
    {!!proposals.length&&<div className="wb-proposed-tools">
      <select aria-label="Frankie proposal" value={proposal} onChange={event=>setProposal(event.currentTarget.value)} disabled={busy}>
        <option value="">Choose a Frankie proposal</option>
        {proposals.map(item=><option key={item.id} value={item.id}>{item.sheet.toUpperCase()} · {new Date(item.createdAt).toLocaleString()}</option>)}
      </select>
      <button type="button" disabled={busy || dirty || !!editing || modalOpen || !proposal || draft.revision===0} onClick={()=>void importProposal()}>Add to proposed order</button>
    </div>}
    {message&&<p role="status">{message}</p>}
    {error&&!editing&&<p role="alert">{error}</p>}
    {editing&&<PlacementForm key={editing.id} line={editing} onSubmit={edit} close={closeEdit} error={error}
      duplicate={document.lines.length<200&&document.lines.some(line=>line.id===editing.id)?
        ()=>startEdit({...editing,id:crypto.randomUUID()}):undefined}
      remove={document.lines.some(line=>line.id===editing.id)?
        ()=>{update(document.lines.filter(line=>line.id!==editing.id));setEditing(null);}:undefined}/>}
    {rationaleOpen&&currentDocument&&<OrderRationale title={market.title} current={currentDocument} draft={document}
      currentRevision={market.revision} draftRevision={draft.revision} rationale={latestRationale} dirty={dirty}
      onClose={()=>setRationaleOpen(false)}/>}
    <DraftOrderPreview dataset={dataset} terms={terms} onBroadcast={changeBroadcast} onNegotiation={setNegotiation}
      onModalChange={setModalOpen} editPlacement={id=>{
        const line=document.lines.find(line=>line.id===id);
        if(line&&!busy)startEdit(line);
      }}/>
  </>;
}

function DraftOrderPreview({dataset,terms,onBroadcast,onNegotiation,onModalChange,editPlacement}:{
  dataset:HeatMapDataset; terms:DraftNegotiations; onBroadcast:(change:BroadcastChange)=>Promise<string|null>;
  onNegotiation:(id:string,terms:DraftNegotiations[string])=>void;onModalChange:(open:boolean)=>void;editPlacement:(id:string)=>void;
}) {
  const host=useRef<HTMLDivElement>(null);
  const zoom=useRef<{mode:number|'fit'}>({mode:'fit'});
  const handlers=useRef({terms,onBroadcast,onNegotiation,onModalChange,editPlacement});
  useEffect(()=>{handlers.current={terms,onBroadcast,onNegotiation,onModalChange,editPlacement};},
    [terms,onBroadcast,onNegotiation,onModalChange,editPlacement]);
  useEffect(()=>{
    const node=host.current;
    if(!node)return;
    const root=node.shadowRoot??node.attachShadow({mode:'open'});
    return mountHeatMap(root,dataset,{
      lines:[],orderOnly:true,proposal:true,zoom:zoom.current,negotiations:handlers.current.terms,
      save:async()=>null,saveBroadcast:change=>handlers.current.onBroadcast(change),
      onEditing:noop,onSelectionTotal:noop,loadResearch:async()=>dataset.research,
      editPlacement:id=>handlers.current.editPlacement(id),
      onNegotiation:(id,value)=>handlers.current.onNegotiation(id,value),
      onModalChange:open=>handlers.current.onModalChange(open),
    });
  },[dataset]);
  return <div ref={host} className="wb-inline-heat-map"/>;
}

function PlacementForm({line,onSubmit,close,duplicate,remove,error}: {
  line:OrderLine;error:string;onSubmit:(event:FormEvent<HTMLFormElement>)=>void;close:()=>void;duplicate?:()=>void;remove?:()=>void;
}) {
  const [media,setMedia]=useState(line.media);
  const digital=media==='Digital';
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();},[]);
  return <dialog ref={dialog} className="wb-dialog" aria-label="Edit proposed placement" onCancel={event=>{event.preventDefault();close();}}>
  <form className="wb-proposed-form" aria-label="Edit proposed placement" onSubmit={onSubmit}>
    <h3>{line.program||'Add placement'}</h3>
    {error&&<p role="alert">{error}</p>}
    <label>Medium<select name="media" value={media} onChange={event=>setMedia(event.currentTarget.value as OrderLine['media'])}>
      <option>TV</option><option>Radio</option><option>Digital</option>
    </select></label>
    <label>{digital?'Vendor':'Station'}<input name="station" defaultValue={line.station} maxLength={200}/></label>
    <label>Program or placement<input name="program" defaultValue={line.program} maxLength={400}/></label>
    <label>Format<input name="format" defaultValue={line.format} maxLength={120}/></label>
    <label>Run days<input name="days" defaultValue={line.days} maxLength={120}/></label>
    <label>Start<input name="start" type="date" defaultValue={line.start}/></label>
    <label>End<input name="end" type="date" defaultValue={line.end}/></label>
    {!digital&&<>
      <label>Rate per spot ($)<input name="rate" type="number" min="0" step=".01" defaultValue={decimal(line.rate)}/></label>
      <label>Spots<input name="quantity" type="number" min="0" step="1" defaultValue={line.quantity??''}/></label>
      <label>Weekly spots<input name="weekly" defaultValue={line.workbook?.weekly??''}/></label>
    </>}
    <label>{digital?'Media amount ($)':'Fixed line amount ($)'}<input name="amount" type="number" min="0" step=".01" defaultValue={decimal(line.amount)}/></label>
    {digital&&<label>Fee (%)<input name="fee" type="number" min="0" max="100" step=".01" defaultValue={decimal(line.feeBasisPoints)}/></label>}
    <label>Impressions<input name="impressions" type="number" min="0" step="1" defaultValue={line.impressions??''}/></label>
    <label className="wb-proposed-check"><input type="checkbox" name="noCharge" defaultChecked={line.noCharge}/> No charge</label>
    <label className="wb-proposed-notes">Notes<textarea name="notes" rows={2} defaultValue={line.workbook?.internalNotes??line.notes} maxLength={5000}/></label>
    <div className="wb-proposed-tools"><button type="submit" className="primary">Update placement</button>
      {duplicate&&<button type="button" onClick={duplicate}>Duplicate</button>}
      {remove&&<button type="button" onClick={remove}>Remove</button>}
      <button type="button" onClick={close}>Cancel</button></div>
  </form></dialog>;
}

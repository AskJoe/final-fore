'use client';

import {useEffect,useMemo,useState,type FormEvent} from 'react';
import type {WorkingOrder as Draft} from '@/lib/order-assistant/working-order';
import {calculatedOrderCpm, orderLineCharges} from '@/lib/orders/metrics';
import type {OrderDocument,OrderLine} from '@/lib/orders/store';
import {topcoPrint} from '@/lib/orders/topco-print';
import {importFrankiePlacements,openWorkingOrder,saveWorkingOrder} from './working-order-actions';
import {money,type Market} from './model';

type Reference=Parameters<typeof openWorkingOrder>[0];
type Proposal={ id:string; createdAt:string; sheet:string };
const brand='/brand/media-order-logo.png';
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

export default function WorkingOrder({campaign,market,onDirty}: {
  campaign:string; market:Market; onDirty:(dirty:boolean)=>void;
}) {
  const [draft,setDraft]=useState<Draft|null>(null);
  const [document,setDocument]=useState<OrderDocument|null>(null);
  const [proposals,setProposals]=useState<Proposal[]>([]);
  const [proposal,setProposal]=useState('');
  const [editing,setEditing]=useState<OrderLine|null>(null);
  const [busy,setBusy]=useState(true);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [attempt,setAttempt]=useState(0);
  const [preview,setPreview]=useState(true);
  const reference:Reference=useMemo(()=>({campaign,market:market.id,order:market.order}),[campaign,market.id,market.order]);

  function accept(next:Draft) {
    setDraft(next);
    setDocument(next.document);
    setEditing(null);
    onDirty(false);
  }

  useEffect(()=>{
    let active=true;
    setBusy(true);
    setError('');
    openWorkingOrder(reference).then(result=>{
      if(!active)return;
      if(!result.value){setError(result.error);return;}
      setDraft(result.value.draft);
      setDocument(result.value.draft.document);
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
      const result=await saveWorkingOrder(reference,{revision:draft.revision,sourceRevision:draft.sourceRevision},document);
      if(result.value){accept(result.value);setMessage('Proposed order saved.');}
      else setError(result.error);
    } catch {setError('Unable to save the proposed order. Your edits are still here.');}
    finally {setBusy(false);}
  }

  async function importProposal() {
    if(!draft || document!==draft.document || !proposal || busy)return;
    setBusy(true);setError('');setMessage('');
    try {
      const result=await importFrankiePlacements(reference,{revision:draft.revision,sourceRevision:draft.sourceRevision},proposal);
      if(result.value){accept(result.value);setProposal('');setMessage('Frankie’s placements are in the proposed order.');}
      else setError(result.error);
    } catch {setError('Unable to bring these placements into the proposed order.');}
    finally {setBusy(false);}
  }

  const previewMarkup=useMemo(()=>document?
    topcoPrint({...document,number:''},brand,market.title,true,'Frankie’s proposed order')
    : '',[document,market.title]);

  if(!document || !draft)return <>
    {busy&&<p role="status">Opening proposed order…</p>}
    {error&&<p role="alert">{error} <button type="button" onClick={()=>setAttempt(n=>n+1)}>Retry</button></p>}
  </>;

  const proposed=amount(document);
  const currentCount=market.lines.reduce((total,line)=>total+line.amount,0);
  const difference=proposed.known-currentCount;
  const dirty=document!==draft.document;
  const update=(lines:OrderLine[])=>{
    setDocument({...document,lines});
    setMessage('');
    onDirty(true);
  };
  const startEdit=(line:OrderLine)=>{
    setEditing(line);
    onDirty(true);
  };
  const closeEdit=()=>{
    setEditing(null);
    setError('');
    onDirty(dirty);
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
      <button type="button" onClick={()=>setPreview(value=>!value)} aria-pressed={preview}>Order preview</button>
      <button type="button" disabled={busy || !!editing || document.lines.length>=200} onClick={()=>startEdit(blankLine(market.id,document))}>Add placement</button>
      <button type="button" className="primary" disabled={busy || !!editing || !dirty && draft.revision>0} onClick={()=>void save()}>
        {draft.revision>0?'Save proposed order':'Save working copy'}
      </button>
      {dirty&&!editing&&<button type="button" disabled={busy} onClick={()=>{accept(draft);setError('');setMessage('');}}>Discard unsaved edits</button>}
      {!dirty&&!editing&&error&&<button type="button" disabled={busy} onClick={()=>setAttempt(n=>n+1)}>Reload draft</button>}
    </div>
    {!!proposals.length&&<div className="wb-proposed-tools">
      <select aria-label="Frankie proposal" value={proposal} onChange={event=>setProposal(event.currentTarget.value)} disabled={busy}>
        <option value="">Choose a Frankie proposal</option>
        {proposals.map(item=><option key={item.id} value={item.id}>{item.sheet.toUpperCase()} · {new Date(item.createdAt).toLocaleString()}</option>)}
      </select>
      <button type="button" disabled={busy || dirty || !!editing || !proposal || draft.revision===0} onClick={()=>void importProposal()}>Add to proposed order</button>
    </div>}
    {message&&<p role="status">{message}</p>}
    {error&&<p role="alert">{error}</p>}
    {editing&&<PlacementForm key={editing.id} line={editing} onSubmit={edit} close={closeEdit}/>}
    <details className="wb-proposed-lines">
      <summary>Edit placements</summary>
      {document.lines.length>0?<ul>{document.lines.map(line=><li key={line.id}>
        <span><strong>{[line.station,line.program].filter(Boolean).join(' · ')}</strong> <small>{line.media}</small></span>
        <span className="wb-proposed-line-actions">
          <button type="button" disabled={busy||!!editing} onClick={()=>startEdit(line)}>Edit</button>
          <button type="button" disabled={busy||!!editing||document.lines.length>=200} onClick={()=>startEdit({...line,id:crypto.randomUUID()})}>Duplicate</button>
          <button type="button" disabled={busy||!!editing} onClick={()=>update(document.lines.filter(row=>row.id!==line.id))}>Remove</button>
        </span>
      </li>)}</ul>:<p>Add a placement to start planning.</p>}
    </details>
    {preview&&<iframe title="Frankie’s proposed media order" className="wb-proposed-preview" sandbox="" srcDoc={previewMarkup}/>}
  </>;
}

function PlacementForm({line,onSubmit,close}: {line:OrderLine;onSubmit:(event:FormEvent<HTMLFormElement>)=>void;close:()=>void}) {
  const [media,setMedia]=useState(line.media);
  const digital=media==='Digital';
  return <form className="wb-proposed-form" aria-label="Edit proposed placement" onSubmit={onSubmit}>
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
    <div className="wb-proposed-tools"><button type="submit">Update placement</button><button type="button" onClick={close}>Cancel</button></div>
  </form>;
}

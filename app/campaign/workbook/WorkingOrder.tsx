'use client';
import {recount} from '@/lib/orders/broadcast-delivery';

import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import type {DraftNegotiations, WorkingOrder as Draft} from '@/lib/order-assistant/working-order';
import {calculatedOrderCpm, orderLineCharges} from '@/lib/orders/metrics';
import type {OrderDocument,OrderLine} from '@/lib/orders/store';
import {broadcastChangeSchema,canSaveBroadcastSchedule,projectBroadcastSchedule,type BroadcastChange} from '@/lib/orders/spot-assignments';
import type {SavedRationale} from '@/lib/order-assistant/order-rationale';
import type {PriorRate} from '@/lib/orders/prior-broadcast';
import {broadcastPlacementSlots,broadcastSlotIdentities} from '@/lib/orders/broadcast-slot-identities';
import {heatMapDataset,type HeatMapDataset} from './view/dataset';
import OrderRationale from './OrderRationale';
import {mountHeatMap} from './view/inline.generated.mjs';
import {downloadWorkingOrderPdf,importFrankiePlacements,openWorkingOrder,saveWorkingOrder} from './working-order-actions';
import type {Market} from './model';
import OrderPaneHeader,{type OrderPaneBudget} from './OrderPaneHeader';

type Reference=Parameters<typeof openWorkingOrder>[0];
type Proposal={ id:string; createdAt:string; sheet:string };
const emptyTerms:DraftNegotiations={};
type PriorHistory=(PriorRate&{media:'TV'|'Radio'})[];
type SlotEvidence=NonNullable<Awaited<ReturnType<typeof openWorkingOrder>>['value']>['slotEvidence'];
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

function newLine(original:OrderLine,data:FormData):OrderLine {
  const media=value(data,'media') as OrderLine['media'];
  const digital=media==='Digital';
  const weekly=digital?'':value(data,'weekly').replace(/\s+/g,' ');
  if(weekly && (!/^\d{1,6}( \d{1,6})*$/.test(weekly) || weekly.split(' ').length>53))
    throw Error('Enter up to 53 weekly spot counts separated by spaces.');
  const counts=weekly?weekly.split(' ').map(Number):[];
  const station=value(data,'station'),program=value(data,'program');
  if(!station&&!program)throw Error('Enter a station or placement name.');
  const line:OrderLine={
    ...original,media,station,program,format:value(data,'format'),days:value(data,'days'),
    start:value(data,'start'),end:value(data,'end'),rate:digital?null:number(data,'rate',100),
    quantity:digital?null:counts.length?counts.reduce((total,count)=>total+count,0):number(data,'quantity'),
    amount:number(data,'amount',100),feeBasisPoints:digital?number(data,'fee',100):null,
    noCharge:data.has('noCharge'),notes:String(data.get('notes')??''),impressions:number(data,'impressions'),
  };
  if(digital||media!==original.media||station!==original.station||program!==original.program||line.impressions!==original.impressions)
    delete line.impressionBasis;
  else if(line.quantity!==original.quantity)Object.assign(line,recount(original,line.quantity));
  if(counts.length){
    line.weeks=counts.filter(Boolean).length;
    line.spotsPerWeek=counts.every(count=>count===counts[0])?counts[0]:null;
    line.workbook={vendor:'',terms:'',fixedCPM:null,weekly,internalNotes:line.notes};
  }
  return {...line,calculatedCpm:calculatedOrderCpm(line)};
}

function blankLine(market:string,document:OrderDocument):OrderLine {
  return {
    id:crypto.randomUUID(),marketId:market,media:'TV',station:'',program:'',format:':30',days:'',
    start:document.start,end:document.end,rate:null,quantity:null,amount:null,impressions:null,noCharge:false,notes:'',
  };
}

export default function WorkingOrder({campaign,market,year,budget,onDirty,onOpenRegions}: {
  campaign:string; market:Market; year:number; budget:OrderPaneBudget; onDirty:(dirty:boolean)=>void; onOpenRegions:()=>void;
}) {
  const [draft,setDraft]=useState<Draft|null>(null);
  const [rationaleOpen,setRationaleOpen]=useState(false);
  const [latestRationale,setLatestRationale]=useState<SavedRationale>();
  const [currentDocument,setCurrentDocument]=useState<OrderDocument|null>(null);
  const document=draft?.document;
  const terms=draft?.negotiations??emptyTerms;
  const sourceRevision=draft?.sourceRevision;
  const saving=useRef(false);
  const [history,setHistory]=useState<PriorHistory>([]);
  const [slotEvidence,setSlotEvidence]=useState<SlotEvidence>(null);
  const [modalOpen,setModalOpen]=useState(false);
  const [pdfBusy,setPdfBusy]=useState(false);
  const [proposals,setProposals]=useState<Proposal[]>([]);
  const [proposal,setProposal]=useState('');
  const [adding,setAdding]=useState<OrderLine|null>(null);
  const [busy,setBusy]=useState(true);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [attempt,setAttempt]=useState(0);
  const reference:Reference=useMemo(()=>({campaign,market:market.id,order:market.order}),[campaign,market.id,market.order]);

  function accept(next:Draft) {
    setDraft(next);
    setLatestRationale(next.rationale);
  }

  useEffect(()=>{
    let active=true;
    setBusy(true);
    setError('');
    openWorkingOrder(reference).then(result=>{
      if(!active)return;
      if(!result.value){setError(result.error);return;}
      accept(result.value.draft);
      setCurrentDocument(result.value.currentDocument??result.value.draft.document);
      setHistory(result.value.history??[]);
      setSlotEvidence(result.value.slotEvidence);
      setProposal('');
      setProposals(result.value.proposals);
    }).catch(()=>{if(active)setError('Unable to open Frankie’s proposed order.');})
      .finally(()=>{if(active)setBusy(false);});
    return ()=>{active=false;};
  },[reference,attempt]);

  async function save(next:OrderDocument,nextTerms:DraftNegotiations,keepPreview=false) {
    if(!draft || busy || saving.current)return 'Wait for the current draft save to finish.';
    saving.current=true;
    setBusy(true);setError('');setMessage('');
    try {
      const result=await saveWorkingOrder(reference,{revision:draft.revision,sourceRevision:draft.sourceRevision},next,nextTerms);
      if(!result.value)return result.error;
      // A negotiation target alone does not change the print data. Keep the open rate editor mounted.
      accept(keepPreview?{...result.value,document:draft.document}:result.value);
      setMessage('Proposed order saved.');
      return null;
    } catch {
      return 'Unable to save the proposed order. Try again.';
    } finally {
      saving.current=false;
      setBusy(false);
    }
  }

  async function importProposal() {
    if(!draft || !proposal || busy || saving.current)return;
    setBusy(true);setError('');setMessage('');
    try {
      const result=await importFrankiePlacements(reference,{revision:draft.revision,sourceRevision:draft.sourceRevision},proposal);
      if(result.value){accept(result.value);setProposal('');setMessage('Frankie’s placements are in the proposed order.');}
      else setError(result.error);
    } catch {setError('Unable to bring these placements into the proposed order.');}
    finally {setBusy(false);}
  }

  const identities=useMemo(()=>slotEvidence?broadcastSlotIdentities(slotEvidence.catalog,slotEvidence.history):null,[slotEvidence]);
  const identityOrder=draft?.revision?{campaignId:campaign,orderId:market.order,revision:draft.revision}:
    {orderId:market.order,revision:market.revision};
  const dataset=useMemo(()=>document&&sourceRevision!=null?heatMapDataset({...document,number:''},{
    market:market.title,marketId:market.id,orderId:market.order,campaign,revision:sourceRevision,year,budget:market.available,
    priorRates:{TV:history.filter(line=>line.media==='TV'),Radio:history.filter(line=>line.media==='Radio')},
    orderSource:'Frankie’s Proposed Order',identities,
    identityOrder:draft?.revision?{campaignId:campaign,orderId:market.order,revision:draft.revision}:{orderId:market.order,revision:market.revision},
  }):null,[document,draft?.revision,sourceRevision,campaign,market.id,market.order,market.revision,market.title,market.available,year,history,identities]);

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

  useEffect(()=>{onDirty(modalOpen||!!adding||busy);},[modalOpen,adding,busy,onDirty]);

  async function showRationale() {
    if(busy)return;
    setBusy(true);setError('');
    try {
      const result=await openWorkingOrder(reference);
      if(result.value){
        const {draft:latest,currentDocument:baseline}=result.value;
        accept(latest);
        setCurrentDocument(baseline??latest.document);
        setSlotEvidence(result.value.slotEvidence);
      }else setError(result.error);
    } catch {setError('Unable to refresh the saved rationale.');}
    finally {setBusy(false);setRationaleOpen(true);}
  }

  if(!document || !draft || !dataset)return <>
    <OrderPaneHeader title="Frankie’s Proposed Order" budget={budget}/>
    <div className="wb-order-pane-body">
      {busy&&<p role="status">Opening proposed order…</p>}
      {error&&<p role="alert">{error} <button type="button" onClick={()=>setAttempt(n=>n+1)}>Retry</button></p>}
    </div>
  </>;

  const proposed=amount(document);
  const setNegotiation=(id:string,value:DraftNegotiations[string])=>
    save(document,{...terms,[id]:value},true);
  const changeBroadcast=async(input:BroadcastChange)=>{
    if(busy)return 'Wait for the current draft save to finish.';
    const parsed=broadcastChangeSchema.safeParse(input);
    if(!parsed.success || parsed.data.kind==='add' || parsed.data.kind==='negotiation')return 'Check the draft spots or rate.';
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
    }
    if(next.workbook){
      next.workbook={...next.workbook};
      delete next.workbook.approved;
    }
    const nextTerms=change.kind==='rate'?{...terms,[original.id]:{active:false,target:null}}:terms;
    const error=await save({...document,lines:document.lines.map(line=>line===original?next:line)},nextTerms);
    if(!error)setModalOpen(false);
    return error;
  };
  const closeAdd=()=>{
    setAdding(null);
    setError('');
  };
  const add=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(!adding || busy)return;
    try {
      const line=newLine(adding,new FormData(event.currentTarget));
      const error=await save({...document,lines:[...document.lines,line]},terms);
      if(error)setError(error);
      else closeAdd();
    } catch(problem){setError(problem instanceof Error?problem.message:'Check this placement.');}
  };

  return <>
    <OrderPaneHeader title="Frankie’s Proposed Order" budget={budget} total={proposed.known} unpriced={proposed.unpriced}
      revision={'From revision '+draft.sourceRevision} actions={<>
      <button type="button" className="wb-rationale-trigger" disabled={busy||modalOpen||!!adding} onClick={()=>void showRationale()}>
        <span aria-hidden="true">ⓘ</span> Why this order
      </button>
      <button type="button" aria-label="Download proposed PDF" aria-busy={pdfBusy}
        disabled={pdfBusy || !!adding || modalOpen || !document.lines.length} onClick={()=>void downloadPdf()}>
        Download PDF
      </button>
      <button type="button" disabled={busy || !!adding || modalOpen || document.lines.length>=200} onClick={()=>{setError('');setAdding(blankLine(market.id,document));}}>Add placement</button>
      <button type="button" onClick={onOpenRegions}>Spreadsheet view</button>
      {draft.revision===0&&<button type="button" className="primary" disabled={busy||!!adding||modalOpen}
        onClick={async()=>{const error=await save(document,terms);if(error)setError(error);}}>Save working copy</button>}
      {!adding&&error&&<button type="button" disabled={busy} onClick={()=>setAttempt(n=>n+1)}>Reload draft</button>}
      {!!proposals.length&&<>
        <select aria-label="Frankie proposal" value={proposal} onChange={event=>setProposal(event.currentTarget.value)} disabled={busy}>
          <option value="">Choose a Frankie proposal</option>
          {proposals.map(item=><option key={item.id} value={item.id}>{item.sheet.toUpperCase()} · {new Date(item.createdAt).toLocaleString()}</option>)}
        </select>
        <button type="button" disabled={busy || !!adding || modalOpen || !proposal || draft.revision===0} onClick={()=>void importProposal()}>Add to proposed order</button>
      </>}
      {message&&<small role="status">{message}</small>}
      {error&&!adding&&<small role="alert">{error}</small>}
    </>}/>
    <div className="wb-order-pane-body">
      {adding&&<AddPlacementForm line={adding} onSubmit={add} close={closeAdd} busy={busy} error={error}/>}
      {rationaleOpen&&currentDocument&&<OrderRationale title={market.title} current={currentDocument} draft={document}
        currentRevision={market.revision} draftRevision={draft.revision} rationale={latestRationale} dirty={false} reference={reference}
        slotLinks={identities?{current:broadcastPlacementSlots(identities,currentDocument.lines,{orderId:market.order,revision:market.revision}),
          proposed:broadcastPlacementSlots(identities,document.lines,identityOrder)}:undefined}
        onClose={()=>setRationaleOpen(false)}/>}
      <DraftOrderPreview dataset={dataset} terms={terms} onBroadcast={changeBroadcast} onNegotiation={setNegotiation}
        onModalChange={setModalOpen}/>
    </div>
  </>;
}

function DraftOrderPreview({dataset,terms,onBroadcast,onNegotiation,onModalChange}:{
  dataset:HeatMapDataset; terms:DraftNegotiations; onBroadcast:(change:BroadcastChange)=>Promise<string|null>;
  onNegotiation:(id:string,terms:DraftNegotiations[string])=>Promise<string|null>;onModalChange:(open:boolean)=>void;
}) {
  const host=useRef<HTMLDivElement>(null);
  const zoom=useRef<{mode:number|'fit'}>({mode:'fit'});
  const handlers=useRef({terms,onBroadcast,onNegotiation,onModalChange});
  useEffect(()=>{handlers.current={terms,onBroadcast,onNegotiation,onModalChange};},
    [terms,onBroadcast,onNegotiation,onModalChange]);
  useEffect(()=>{
    const node=host.current;
    if(!node)return;
    const root=node.shadowRoot??node.attachShadow({mode:'open'});
    return mountHeatMap(root,dataset,{
      lines:[],orderOnly:true,proposal:true,zoom:zoom.current,negotiations:handlers.current.terms,
      save:async()=>null,saveBroadcast:change=>handlers.current.onBroadcast(change),
      onEditing:noop,onSelectionTotal:noop,loadResearch:async()=>dataset.research,
      onNegotiation:(id,value)=>handlers.current.onNegotiation(id,value),
      onModalChange:open=>handlers.current.onModalChange(open),
    });
  },[dataset]);
  return <div ref={host} className="wb-inline-heat-map"/>;
}

function AddPlacementForm({line,onSubmit,close,busy,error}: {
  line:OrderLine;busy:boolean;error:string;onSubmit:(event:FormEvent<HTMLFormElement>)=>void;close:()=>void;
}) {
  const [media,setMedia]=useState(line.media);
  const digital=media==='Digital';
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();},[]);
  return <dialog ref={dialog} className="wb-dialog" aria-label="Add proposed placement" onCancel={event=>{event.preventDefault();if(!busy)close();}}>
  <form className="wb-proposed-form" aria-label="Add proposed placement" onSubmit={onSubmit}>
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
    <div className="wb-proposed-tools"><button type="submit" className="primary" disabled={busy}>{busy?'Saving…':'Add placement'}</button>
      <button type="button" disabled={busy} onClick={close}>Cancel</button></div>
  </form></dialog>;
}

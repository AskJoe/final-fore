'use client';

import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  automaticItems, campaignChecklistUrl, checklistCampaignParams, checklistGroups, checklistItems,
  checklistKey, checklistValue, overviewItems, subjectItems,
  type ChecklistChange, type ChecklistChoice, type ChecklistEntry, type ChecklistEvidence,
  type ChecklistItem, type ChecklistMarketView, type ChecklistSubject, type ChecklistView,
} from '@/lib/campaign-checklist';

type Apply = (change: ChecklistChange) => Promise<boolean>;
type Target = {marketId:string; item:ChecklistItem; subject:string};
type Stage = 'overview' | typeof checklistGroups[number][0];
const allItems = Object.keys(checklistItems) as ChecklistItem[];
const statusChoices: ReadonlyArray<[ChecklistChoice,string]> = [['done','Check'],['open','Uncheck'],['na','Mark N/A']];
const dateFormat = new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
function flight(start:string,end:string) {
  const dates = [start,end].map(value=>value && Date.parse(value+'T00:00:00Z')).filter((date): date is number=>typeof date==='number'&&Number.isFinite(date));
  return dates.length ? dates.map(date=>dateFormat.format(date)).join('–') : 'Dates open';
}
function errorMessage(error:unknown) {
  return error instanceof Error ? error.message : 'Unable to reach the campaign checklist.';
}

function MarketNotes({market,entry,pending,apply}: {
  market:ChecklistMarketView; entry?:ChecklistEntry; pending:boolean; apply:Apply;
}) {
  const [draft,setDraft] = useState<{value:string;revision:number} | null>(null);
  const value = entry?.value ?? '';
  const revision = entry?.revision ?? 0;
  const changed = draft && draft.value !== value;
  const stale = Boolean(changed && draft.revision !== revision);
  return <form className="ff-check-notes" onSubmit={async event=>{
    event.preventDefault();
    if (draft && !stale && await apply({marketId:market.id,subject:'',item:'notes',...draft})) setDraft(null);
  }}>
    <label>Market notes<textarea rows={2} maxLength={2000} value={draft?.value ?? value}
      onChange={event=>setDraft({value:event.target.value,revision:draft?.revision ?? revision})}/></label>
    {stale && <div className="ff-check-note-conflict">
      <p>Latest team note: {value || 'Empty'}</p>
      <button type="button" onClick={()=>setDraft(null)}>Use team note</button>
      <button type="button" onClick={()=>setDraft(draft && {...draft,revision})}>Keep my text</button>
    </div>}
    <button type="submit" disabled={pending || !changed || stale}>Save note</button>
  </form>;
}

const Cell = memo(function Cell({marketId,marketName,item,checked,mode,revision,saving,apply,onDetails}: {
  marketId:string; marketName:string; item:ChecklistItem; checked:boolean;
  mode:ReturnType<typeof checklistValue>['mode']; revision:number;
  saving:boolean; apply:Apply; onDetails:(target:Target)=>void;
}) {
  const label = marketName + ' — ' + checklistItems[item][1];
  const description = mode==='na' ? 'N/A' : mode==='automatic' ? 'Automatic check' :
    mode==='manual' ? 'Manual choice' : 'Open';
  return <td className="ff-check-cell">
    <span className="ff-check-control" data-state={mode}>
      <input aria-label={label} title={description} type="checkbox" checked={checked} disabled={saving}
        ref={element=>{if(element)element.indeterminate=mode==='na';}}
        onChange={event=>void apply({marketId,subject:'',item,value:event.target.checked?'done':'open',revision})}/>
      <button type="button" onClick={()=>onDetails({marketId,item,subject:''})} aria-label={'Status details for ' + label}>⋯</button>
    </span>
  </td>;
});

function ChecklistDetails({target,market,subject,entry,proof,busy,error,notice,apply,onChange,onClose}: {
  target:Target; market:ChecklistMarketView; subject?:ChecklistSubject; entry?:ChecklistEntry; proof?:ChecklistEvidence;
  busy:boolean; error:string; notice:string; apply:Apply; onChange:(item:ChecklistItem)=>void; onClose:()=>void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const element=dialog.current;
    if (element && !element.open) element.showModal();
  },[]);
  const state=checklistValue(proof,entry?.value);
  const resetLabel=automaticItems.includes(target.item) ? 'Use automatic status' : 'Clear manual choice';
  const change=(value:ChecklistChoice)=>apply({...target,value,revision:entry?.revision ?? 0});
  return <dialog ref={dialog} className="ff-check-dialog" aria-labelledby="ff-status-title" onClose={onClose}>
    <div className="ff-check-dialog-content">
      <header>
        <div><h2 id="ff-status-title">{checklistItems[target.item][1]}</h2><p>{[market.name,subject?.label].filter(Boolean).join(' · ')}</p></div>
        <button aria-label="Close status details" onClick={()=>dialog.current?.close()} type="button">×</button>
      </header>
      {subject && <label>Checklist item<select value={target.item} onChange={event=>onChange(event.target.value as ChecklistItem)}>
        {subjectItems.map(item=><option key={item} value={item}>{checklistItems[item][1]}</option>)}
      </select></label>}
      <div className="ff-check-evidence">
        <strong>{state.mode==='na'?'N/A':state.mode==='manual'?(state.checked?'Manually checked':'Manually unchecked'):
          state.mode==='automatic'?'Automatically checked':'Open'}</strong>
        {proof ? <p><a href={proof.href}>{proof.label}</a></p> : <p>No automatic evidence is recorded for this item.</p>}
        {entry?.updatedAt && <p>Last updated by {entry.updatedBy} on {new Date(entry.updatedAt).toLocaleString()}.</p>}
      </div>
      {error && <p className="ow-feedback" role="alert">{error}</p>}
      <p role="status">{busy?'Saving…':notice}</p>
      <div className="ff-check-actions" aria-label="Update checklist status">
        {statusChoices.map(([value,label])=><button type="button" key={value} disabled={busy}
          aria-pressed={entry?.value===value} onClick={()=>void change(value)}>{label}</button>)}
        {entry && entry.value!=='auto' && <button disabled={busy} type="button" onClick={()=>void change('auto')}>{resetLabel}</button>}
      </div>
    </div>
  </dialog>;
}

export default function CampaignChecklist({campaignId,planUrl}:{campaignId:string;planUrl:string}) {
  const [snapshot,setSnapshot] = useState<ChecklistView>();
  const [stage,setStage] = useState<Stage>('overview');
  const [query,setQuery] = useState('');
  const [region,setRegion] = useState('');
  const [status,setStatus] = useState('');
  const [expanded,setExpanded] = useState<string | null>(null);
  const [target,setTarget] = useState<Target | null>(null);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [pendingChoices,setPendingChoices] = useState(() => new Map<string,ChecklistChange>());
  const pending = useRef(new Set<string>());
  const refreshAfterSave = useRef(false);
  const loading = useRef(false);
  const generation = useRef(0);
  const endpoint = '/api/campaign/checklist?' + new URLSearchParams({campaignId});

  const refresh=useCallback(async (reportError=true)=>{
    if (pending.current.size) return;
    const request=++generation.current;
    loading.current=true;
    try {
      const response=await fetch(endpoint,{cache:'no-store'});
      const data=await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load the checklist.');
      if (request===generation.current) setSnapshot(data as ChecklistView);
    } catch (error) {
      if (reportError && request===generation.current) setError(errorMessage(error));
    } finally {
      if (request===generation.current) loading.current=false;
    }
  },[endpoint]);
  useEffect(()=>{
    void refresh();
    const refreshVisible=()=>{
      if (document.visibilityState==='visible' && !loading.current) void refresh(false);
    };
    const interval=window.setInterval(refreshVisible,30000);
    window.addEventListener('focus',refreshVisible);
    return ()=>{
      ++generation.current;
      window.clearInterval(interval);
      window.removeEventListener('focus',refreshVisible);
    };
  },[refresh]);

  const apply=useCallback<Apply>(async change=>{
    const key=checklistKey(change);
    if (pending.current.has(key)) return false;
    pending.current.add(key);
    loading.current=false;
    ++generation.current;
    setPendingChoices(previous=>new Map(previous).set(key,change));
    setNotice('');
    setError('');
    let conflicted=false;
    try {
      const response=await fetch(endpoint,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(change)});
      const data=await response.json();
      conflicted=response.status===409;
      if (!response.ok) throw new Error(data.error || 'Unable to save the checklist choice.');
      const entry=data as ChecklistEntry;
      setSnapshot(previous=>previous && {...previous,entries:[...previous.entries.filter(item=>checklistKey(item)!==checklistKey(entry)),entry]});
      setNotice('Saved for the team.');
      return true;
    } catch (error) {
      setError(errorMessage(error));
      return false;
    } finally {
      pending.current.delete(key);
      setPendingChoices(previous=>{
        const next=new Map(previous);
        next.delete(key);
        return next;
      });
      if (conflicted) refreshAfterSave.current=true;
      if (refreshAfterSave.current && !pending.current.size) {
        refreshAfterSave.current=false;
        void refresh(false);
      }
    }
  },[endpoint,refresh]);

  const entries=useMemo(()=>new Map(snapshot?.entries.map(entry=>[checklistKey(entry),entry])),[snapshot]);
  const findEntry=(marketId:string,item:ChecklistChange['item'],subject='')=>{
    const key=checklistKey({marketId,item,subject});
    const previous=entries.get(key);
    const choice=pendingChoices.get(key);
    if (!choice || item==='notes') return previous;
    return {...choice,updatedAt:previous?.updatedAt ?? '',updatedBy:previous?.updatedBy ?? ''};
  };
  const isSaving=(marketId:string,item:ChecklistChange['item'],subject='')=>
    pendingChoices.has(checklistKey({marketId,item,subject}));
  const markets=snapshot?.markets ?? [];
  const columns=stage==='overview'?overviewItems:allItems.filter(item=>checklistItems[item][0]===stage);
  const groups=checklistGroups.map(([id,label])=>({id,label,count:columns.filter(item=>checklistItems[item][0]===id).length})).filter(group=>group.count);
  const visible=markets.filter(market=>{
    if (region && market.region!==region || !market.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
    const value=(item:ChecklistItem)=>checklistValue(market.automatic[item],findEntry(market.id,item)?.value);
    if (status==='research') return !value('research').checked && value('research').mode!=='na';
    if (status==='open') return columns.some(item=>!value(item).checked && value(item).mode!=='na');
    if (status==='manual') return snapshot?.entries.some(entry=>entry.marketId===market.id && entry.item!=='notes' && entry.value!=='auto');
    return true;
  });
  const count=(item:ChecklistItem)=>markets.filter(market=>checklistValue(market.automatic[item],findEntry(market.id,item)?.value).checked).length;
  const campaign=snapshot?.campaign;
  const targetMarket=markets.find(market=>market.id===target?.marketId);
  const subject=targetMarket?.subjects.find(item=>item.id===target?.subject);
  const proof=target && targetMarket ? (
    target.subject ? (target.item==='research'?subject?.research:target.item==='repSend'?subject?.repSend:undefined) : targetMarket.automatic[target.item]
  ) : undefined;
  const navigation='/campaign/calendar?' + (campaign ? checklistCampaignParams(campaign) : new URLSearchParams({campaignId,workflow:'broadcast'}));

  return <>
    <header className="ff-check-heading"><h1>Campaign</h1></header>
    <nav className="campaign-view-nav" aria-label="Campaign views">
      <a href={planUrl}>Campaign plan</a>
      <a href={navigation}>Calendar</a>
      <a href={campaignChecklistUrl(campaignId)} aria-current="page">Checklist</a>
    </nav>
    {error && <div className="ow-feedback" role="alert">{error}{!snapshot && <> <button type="button" onClick={()=>{setError('');void refresh();}}>Retry</button></>}</div>}
    {!snapshot && !error && <p role="status">Loading campaign checklist…</p>}
    {snapshot && campaign && <section className="ff-check-work" aria-labelledby="ff-check-title">
      <div className="ff-check-title"><div>
        <h2 id="ff-check-title">{campaign.name}</h2>
        <p>{[campaign.clientName,flight(campaign.start,campaign.end)+(campaign.start||campaign.end?', '+campaign.year:'')].filter(Boolean).join(' · ')}</p>
      </div><a href="/research/files">Incoming research</a></div>
      <dl className="ff-check-totals">
        <div><dt>Campaign markets</dt><dd>{markets.length}</dd></div>
        <div><dt>Research on file</dt><dd>{count('research')}/{markets.length}</dd></div>
        <div><dt>Order drafts saved</dt><dd>{count('draft')}/{markets.length}</dd></div>
        <div><dt>Ad copy sent</dt><dd>{count('copy')}/{markets.length}</dd></div>
      </dl>
      <div className="ff-check-board">
        <div className="ff-check-filters">
          <div className="ff-check-search">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="8.5" cy="8.5" r="4.8"/><path d="m12 12 4 4"/>
            </svg>
            <input type="search" aria-label="Find a market" placeholder="Find market" value={query} onChange={event=>setQuery(event.target.value)}/>
          </div>
          <select aria-label="Filter by region" value={region} onChange={event=>setRegion(event.target.value)}>
            <option value="">All regions</option>
            {[...new Set(markets.map(market=>market.region).filter(Boolean))].map(region=><option key={region}>{region}</option>)}
          </select>
          <select aria-label="Filter by checklist status" value={status} onChange={event=>setStatus(event.target.value)}>
            <option value="">All statuses</option><option value="open">Open items</option>
            <option value="research">Research to verify</option><option value="manual">Manual changes</option>
          </select>
          {(query || region || status) && <button type="button" className="ff-check-clear"
            onClick={()=>{setQuery('');setRegion('');setStatus('');}}>Clear filters</button>}
          <span role="status">{visible.length} of {markets.length} markets</span>
        </div>
        <div className="ff-check-stages" role="group" aria-label="Checklist stage">
          {([['overview','Overview'],...checklistGroups] as const).map(([id,label])=><button type="button" aria-pressed={stage===id}
            key={id} onClick={()=>setStage(id)}>{label}</button>)}
        </div>
        <div className="ff-check-scroll" tabIndex={0} role="region" aria-label="Scrollable market checklist">
          {visible.length ? <table className="ff-check-matrix">
            <caption className="ff-check-reader">Market checklist for {campaign.name}</caption>
            <colgroup><col className="ff-check-market-width"/><col className="ff-check-region-width"/></colgroup>
            {groups.map(group=><colgroup key={group.id} span={group.count}/>)}
            <thead><tr>
              <th rowSpan={2} scope="col" className="ff-check-pin">Market / flight</th><th rowSpan={2} scope="col">Region</th>
              {groups.map(group=><th className={'ff-group-'+group.id} colSpan={group.count} scope="colgroup" key={group.id}>
                {group.count===1 && group.id==='reconcile'?'Reconciliation':group.label}
              </th>)}
            </tr><tr>{columns.map(item=><th scope="col" key={item}>{checklistItems[item][1]}</th>)}</tr></thead>
            <tbody>{visible.map(market=>{
              const open=expanded===market.id;
              const order=market.automatic.draft;
              const research=market.automatic.research;
              return <Fragment key={market.id}>
                <tr className={'ff-check-market'+(open?' ff-check-expanded':'')}>
                  <th scope="row" className="ff-check-pin"><button type="button" aria-expanded={open}
                    aria-controls={open?'ff-detail-'+market.id:undefined} onClick={()=>setExpanded(open?null:market.id)}>
                    <span>{market.name}</span><small>{flight(market.start,market.end)}</small>
                  </button></th>
                  <td>{market.region || 'Unassigned'}</td>
                  {columns.map(item=>{
                    const entry=findEntry(market.id,item);
                    const {checked,mode}=checklistValue(market.automatic[item],entry?.value);
                    return <Cell key={item} marketId={market.id} marketName={market.name} item={item}
                      checked={checked} mode={mode} revision={entry?.revision ?? 0} saving={isSaving(market.id,item)}
                      apply={apply} onDetails={setTarget}/>;
                  })}
                </tr>
                {open && <tr className="ff-check-expansion" id={'ff-detail-'+market.id}><td colSpan={columns.length+2}>
                  <div className="ff-check-market-detail">
                    <section><h3>{market.name} details</h3>
                      <div className="ff-check-actions">
                        {research&&<a href={research.href}>Open the research files</a>}
                        {order&&<a href={order.href}>Open the market order</a>}
                      </div>
                      <MarketNotes market={market} entry={findEntry(market.id,'notes')} pending={isSaving(market.id,'notes')} apply={apply}/>
                    </section>
                    {(['rep','station'] as const).map(kind=>{
                      const subjects=market.subjects.filter(subject=>subject.kind===kind);
                      return <section key={kind}><h3>{kind==='rep'?'Research reps':'Stations and vendors on order'}</h3>
                        {subjects.length?<ul>{subjects.map(subject=><li key={subject.id}>
                          <button type="button" onClick={()=>setTarget({marketId:market.id,subject:subject.id,item:'research'})}>{subject.label}</button>
                          <span>{subject.detail}</span>
                        </li>)}</ul>:<p>{kind==='rep'?'No verified rep upload is linked to this market.':'No saved station or vendor placements are linked to this market.'}</p>}
                      </section>;
                    })}
                  </div>
                </td></tr>}
              </Fragment>;
            })}</tbody>
          </table>:<p className="ff-check-empty">No markets match these filters.</p>}
        </div>
        <div className="ff-check-legend">
          <span><i data-state="automatic" aria-hidden="true"/> Automatic check</span>
          <span><i data-state="manual" aria-hidden="true"/> Manual choice</span>
          <span><i data-state="na" aria-hidden="true"/> N/A</span>
          <span role="status">{pendingChoices.size?'Saving…':notice || 'Edits are shared with the team'}</span>
        </div>
      </div>
    </section>}
    {target && targetMarket && <ChecklistDetails target={target} market={targetMarket} subject={subject}
      entry={findEntry(target.marketId,target.item,target.subject)} proof={proof} busy={isSaving(target.marketId,target.item,target.subject)} error={error} notice={notice} apply={apply}
      onChange={item=>setTarget({...target,item})} onClose={()=>setTarget(null)}/>}
  </>;
}

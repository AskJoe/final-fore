'use client';

import {useEffect,useRef} from 'react';
import {compareProposedOrder,rationaleMetricLabels as labels,rationaleMetricOrder as tableOrder,
  rationaleScopeNames as scopeName,type RationaleSlotLinks,type SavedRationale} from '@/lib/order-assistant/order-rationale';
import type {OrderDocument} from '@/lib/orders/store';
import type {WorkingOrderReference} from '@/lib/order-assistant/working-order-store';
import type {PublishedRationale} from '@/lib/order-assistant/regional-sheet-layout';
import {money} from './model';
import RationaleSheetAction from './RationaleSheetAction';

const values=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const percents=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});

export function ComparisonReport({market,comparison,rationale,published,planned=false}:{
  market:string;comparison:ReturnType<typeof compareProposedOrder>;rationale?:SavedRationale;published?:PublishedRationale;planned?:boolean;
}){
  const report=published??rationale;
  const label=(key:keyof typeof labels)=>planned&&key==='cost'?'Planned cost':labels[key];
  const chart=comparison.metrics.filter(metric=>metric.key!=='weeklySpots');
  const chartMax=Math.max(100,...chart.map(metric=>metric.index??0));
  const callouts=comparison.metrics.filter(metric=>metric.index!==null&&['impressions','cpm'].includes(metric.key));
  const programMax=Math.max(1,...comparison.changes.flatMap(row=>[row.current??0,row.proposed??0]));
  const display=(key:keyof typeof labels,value:number|null,spots?:number|null)=>value===null?
    key==='cpm'&&spots===0?'No placements':'—':
    key==='cost'||key==='cpm'?money(value):values.format(value);
  return <div className="wb-rationale-content">
    <h3>{market} · Current order vs. Frankie’s proposed order</h3>
    <p><strong>{scopeName[comparison.scope]}</strong>{report&&' · '+report.summary}</p>
    <figure className="wb-rationale-chart" aria-label="Current and proposed order indexed comparison">
      <figcaption><strong>Campaign performance comparison</strong><small>Current order indexed to 100%</small></figcaption>
      <div className="wb-chart-key"><span>Current order</span><span>Frankie’s proposed order</span></div>
      {chart.map(metric=><div key={metric.key} className="wb-chart-row">
        <strong>{label(metric.key)}</strong>
        {metric.index===null?<small>{metric.current===0&&metric.proposed!==null?
          display(metric.key,0)+' → '+display(metric.key,metric.proposed):'—'}</small>:<>
          <Bar side="Current" text="100%" size={100/chartMax}/>
          <Bar side="Proposed" text={percents.format(metric.index)+'%'} size={metric.index/chartMax}/>
        </>}
      </div>)}
    </figure>
    {!!callouts.length&&<div className="wb-rationale-callouts">{callouts.map(metric=>{
      const delta=metric.index!-100;
      return <div key={metric.key}><strong>{delta>0?'+':delta<0?'−':''}{percents.format(Math.abs(delta))}%</strong>
        <span>{label(metric.key)}</span></div>;
    })}</div>}
    <table className="wb-rationale-metrics">
      <thead><tr><th scope="col">Metric</th><th scope="col">Current order</th><th scope="col">Frankie’s proposed order</th></tr></thead>
      <tbody>{tableOrder.map(key=>{
        const metric=comparison.metrics.find(item=>item.key===key)!;
        const spots=comparison.metrics.find(item=>item.key==='spots');
        return <tr key={key}><th scope="row">{label(key)}</th>
          <td>{display(key,metric.current,spots?.current)}</td><td>{display(key,metric.proposed,spots?.proposed)}</td></tr>;
      })}</tbody>
    </table>
    <h4>Where I would move the money</h4>
    {comparison.changes.length?<figure className="wb-rationale-chart" aria-label="Changes to spots by program">
      <figcaption>Spots by station and program</figcaption>
      {comparison.changes.map((row,index)=><div className="wb-chart-row" key={index}>
        <strong>{row.label}</strong>
        <Bar side="Current" size={(row.current??0)/programMax} text={display('spots',row.current)}/>
        <Bar side="Proposed" size={(row.proposed??0)/programMax} text={display('spots',row.proposed)}/>
      </div>)}
    </figure>:<p>No changes in spots by program.</p>}
    <h4>What changed and why</h4>
    {published?<ol>{published.reasons.map((reason,index)=><li key={index}>{reason}</li>)}</ol>:
      rationale?<ol>{rationale.reasons.map((reason,index)=><li key={index}><strong>{reason.title}</strong> {reason.detail}</li>)}</ol>:
      <p>Frankie hasn’t saved a rationale for this draft.</p>}
    {!!report?.verification.length&&<><h4>Buying decisions</h4>
      <ul>{report.verification.map((item,index)=><li key={index}>{item}</li>)}</ul></>}
    {!!report?.decisions?.length&&<details>
      <summary>Placement decisions ({report.decisions.length})</summary>
      <table className="wb-rationale-metrics">
        <thead><tr><th>Placement</th><th>Decision</th><th>Evidence and reason</th></tr></thead>
        <tbody>{report.decisions.map(item=><tr key={item.id}>
          <th scope="row">{[item.station,item.program,item.schedule].filter(Boolean).join(' · ')}</th>
          <td>{item.decision}</td><td><strong>{item.evidence}</strong><p>{item.reason}</p>{item.source&&<small>{item.source}</small>}</td>
        </tr>)}</tbody>
      </table>
    </details>}
  </div>;
}

function Bar({side,size,text}:{side:'Current'|'Proposed';size:number;text:string}){
  return <div className="wb-chart-value" aria-label={side+' '+text}>
    <span className="wb-chart-track" aria-hidden="true"><span className={side==='Proposed'?'proposed':''} style={{width:(100*size)+'%'}}/></span>
    <b>{text}</b>
  </div>;
}

export default function OrderRationale({title,current,draft,currentRevision,draftRevision,rationale,dirty,reference,slotLinks,onClose}:{
  title:string;current:OrderDocument;draft:OrderDocument;currentRevision:number;draftRevision:number;
  rationale?:SavedRationale;dirty:boolean;reference:WorkingOrderReference;slotLinks?:RationaleSlotLinks;onClose:()=>void;
}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();},[]);
  const stale=rationale&&(dirty||rationale.draftRevision!==draftRevision||rationale.currentRevision!==currentRevision);
  const scope=rationale?.comparison.scope??(draft.lines.some(line=>line.media==='TV')?'TV':'Broadcast');
  const comparison=rationale?.comparison??compareProposedOrder(current,draft,scope,slotLinks);
  return <dialog ref={dialog} className="wb-dialog wb-rationale-dialog" aria-label="Frankie’s order rationale"
    onCancel={event=>{event.preventDefault();onClose();}}>
    <header><h2>Why this order</h2><button type="button" onClick={onClose}>Close</button></header>
    {stale&&<p role="status">This rationale covers current order revision {rationale.currentRevision} and proposed order revision {rationale.draftRevision}. The orders have since changed.</p>}
    {rationale&&<RationaleSheetAction reference={reference} savedAt={rationale.createdAt}/>}
    <ComparisonReport market={title} comparison={comparison} rationale={rationale}/>
  </dialog>;
}

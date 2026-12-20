'use client';

import {useEffect,useRef,useState,type RefObject} from 'react';
import {createPortal} from 'react-dom';
import {ComparisonReport} from './OrderRationale';
import RationaleSheetAction from './RationaleSheetAction';
import {orderTime} from '@/lib/orders/order-time';
import {readRegions} from './regions-actions';
import type {RankedSlot,RegionsLine,RegionsMarket,RegionsOffers} from './regions-data';
import {money} from './model';
import './regions-sheet.css';

export type RegionsMode='current'|'proposed';
const orderColumns=['Market','Station','Program / daypart','Original','Negotiated','Order','Spots','Order total',
  'Quoted hours','Agreed / used hours','Rate source','File ID / row','Prior year paid','Negotiate to'];
const rankedColumns=['Rank','Station','Program / daypart','Imps / spot','Prior year paid','This year’s price',
  'Negotiate to','Original quote','Quoted hours','Source / row'];
const columns=[...orderColumns,...rankedColumns,'Frankie’s rationale'];
const orderWidths=[145,111,208,94,106,98,65,108,163,167,180,119,112,112];
const widths=[...orderWidths,74,111,208,85,112,112,112,112,163,200,600];
const modeLabel={current:'Current order',proposed:'Frankie’s Proposed Order'};
const price=(value:number|null|undefined)=>value==null?'':money(value);
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
const time=(minute:number)=> {
  const hour=Math.floor(minute/60)%24;
  return (hour%12||12)+':'+String(minute%60).padStart(2,'0')+(hour<12?'a':'p');
};

function sourceQuote(line:RegionsLine,options:RegionsOffers|undefined,slotId?:string) {
  if(!line.start||!line.end) return undefined;
  const hits=options?.quoted.filter(slot=>slot.medium===line.media&&slot.quoteStart&&slot.quoteEnd&&
    slot.quoteStart<=line.start&&slot.quoteEnd>=line.end&&(options.slotCatalogRevision?!!slotId&&slot.slotId===slotId:
    !!line.researchRowId&&slot.researchRowId===line.researchRowId&&slot.station===line.station));
  return hits?.length===1?hits[0]:undefined;
}

function fileRow(file?:string,locator?:string) {
  const row=locator?.match(/\brow\s+(\d+)\b/i)?.[1];
  return [file,row??locator].filter(Boolean).join(' / ');
}

function OrderCells({market,line,options,saved,mode}:{market:string;line:RegionsLine;options?:RegionsOffers;saved?:RegionsLine;mode:RegionsMode}) {
  const sameSchedule=saved&&saved.station===line.station&&saved.program===line.program&&
    saved.format===line.format&&saved.days===line.days;
  const historical=options?.slotCatalogRevision
    ? (mode==='current'?options.orderPricing:options.proposalPricing)?.[line.id]
    : sameSchedule?options?.orderPricing[line.id]:undefined;
  const quote=sourceQuote(line,options,historical?.slotId);
  const prior=historical?.priorRate;
  const ask=quote?.rate??line.rate;
  const target=!line.rateApproval&&prior!=null&&ask!=null&&ask>prior?prior:null;
  const negotiated=line.rateApproval?.rate??quote?.negotiated;
  const schedule=orderTime(line.days,line.program,line.days);
  const agreedHours=schedule.start===null?'':time(schedule.start)+(schedule.end===null?'':'-'+time(schedule.end));
  const source=quote?.sourceName??line.source;
  const locator=quote?.locator??line.locator;
  return <>
    <th className="regions-market-col" scope="row">{market}</th>
    <td><strong>{line.station}</strong></td><td>{line.program}</td>
    <td className="regions-numeric">{price(line.rateApproval?.originalRate??quote?.quote)}</td>
    <td className={negotiated==null?'regions-numeric':'regions-numeric regions-negotiated'}>{price(negotiated)}</td>
    <td className="regions-numeric regions-order-rate">{price(line.rate)}</td>
    <td className="regions-numeric">{line.quantity==null?'':number.format(line.quantity)}</td>
    <td className="regions-numeric">{price(line.total)}</td>
    <td>{quote?.slot||line.quotedHours}</td><td>{[line.days,agreedHours].filter(Boolean).join(' ')}</td>
    <td title={source}>{!quote&&line.sourceYear?line.sourceYear+' '+(locator?.split(' · ')[0]||'order source'):source}</td>
    <td title={locator}>{fileRow(quote?.source??line.sourceId,locator)}</td>
    <td className="regions-numeric" title={historical?.priorRateSource??'Comparable paid rate unavailable'}>
      {price(prior)||(!historical?.slotId&&options?.slotCatalogRevision?'Review slot link':'')}
    </td>
    <td className={target===null?'regions-numeric':'regions-numeric regions-target'}>
      {target!==null?price(target):line.rateApproval?'Approved':prior!=null&&ask!=null?'No increase':''}
    </td>
  </>;
}

function RankedCells({slot,useSlotIds}:{slot:RankedSlot;useSlotIds:boolean}) {
  const target=slot.negotiationTarget;
  return <>
    <td className="regions-split"><strong>{slot.medium} {slot.rank}</strong></td>
    <td><strong>{slot.station}</strong></td><td>{slot.program||slot.slot}</td>
    <td className="regions-numeric">{slot.audience==null?'—':number.format(slot.audience)}</td>
    <td className="regions-numeric" title={slot.priorRateSource??'Comparable paid rate unavailable'}>
      {price(slot.priorRate)||(!slot.slotId&&useSlotIds?'Review slot link':'')}
    </td>
    <td className={slot.negotiated==null?'regions-numeric':'regions-numeric regions-negotiated'}>{price(slot.rate)}</td>
    <td className={target==null?'regions-numeric':'regions-numeric regions-target'}>
      {target!=null?price(target):slot.priorRate!=null&&slot.rate!=null&&slot.rate<=slot.priorRate?'No increase':''}
    </td>
    <td className="regions-numeric">{price(slot.quote)}</td><td>{slot.slot||'—'}</td>
    <td title={slot.locator}>{[slot.sourceName,fileRow(slot.source,slot.locator)].filter(Boolean).join(' · ')}</td>
  </>;
}

function TotalCells({label,rows}:{label:string;rows:RegionsLine[]}) {
  const spots=rows.reduce((sum,line)=>sum+(line.quantity??0),0);
  const subtotal=rows.reduce((sum,line)=>sum+(line.total??0),0);
  return <>
    <th colSpan={6} scope="row">{label}</th>
    <td className="regions-numeric">{number.format(spots)}{rows.some(line=>line.quantity==null)?' + TBD':''}</td>
    <td className="regions-numeric">{money(subtotal)}{rows.some(line=>line.total==null)?' + TBD':''}</td>
    <td colSpan={orderColumns.length-8}/>
  </>;
}

function MarketSection({market,mode,campaign,selected,scroller}:{market:RegionsMarket;mode:RegionsMode;campaign:string;
  selected:boolean;scroller:RefObject<HTMLDivElement|null>}) {
  const section=useRef<HTMLTableSectionElement>(null);
  const [visible,setVisible]=useState(false);
  const [options,setOptions]=useState<RegionsOffers>();
  const [error,setError]=useState('');
  const [attempt,retry]=useState(0);
  const {id,orderId,currentRevision,rationale,proposalRevision}=market;
  useEffect(()=>{
    const element=section.current;
    if(!element||visible) return;
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)) setVisible(true);
    },{root:scroller.current});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[scroller,visible]);
  useEffect(()=>{
    if(selected) setVisible(true);
  },[selected]);
  useEffect(()=>{
    if(!visible||!orderId||!currentRevision) return;
    const controller=new AbortController();
    setError('');
    const query=new URLSearchParams({campaign,market:id,part:'regions',order:orderId,revision:String(currentRevision)});
    if(mode==='proposed'&&proposalRevision)query.set('proposalRevision',String(proposalRevision));
    fetch('/campaign/workbook/view?'+query,{signal:controller.signal}).then(async response=>{
      if(!response.ok) throw Error(response.status===409?'The order changed. Reopen Regions to refresh it.':'Ranked slots are unavailable.');
      const data:RegionsOffers=await response.json();
      if(!controller.signal.aborted)setOptions(data);
    }).catch((failure:unknown)=>{
      if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Ranked slots are unavailable.');
    });
    return ()=>controller.abort();
  },[attempt,campaign,currentRevision,id,mode,orderId,proposalRevision,visible]);
  const rows=mode==='current'?market.current:market.proposed;
  const offers=options?.ranked??[];
  const rowCount=Math.max(rows.length?rows.length+1:1,offers.length);
  const stale=rationale&&(rationale.currentRevision!==currentRevision||rationale.draftRevision!==proposalRevision);
  const currentLines=new Map(market.current.map(line=>[line.id,line]));
  return <tbody ref={section} id={'regions-market-'+id} className={selected?'regions-selected':undefined}>
    {Array.from({length:rowCount},(_,index)=>{
      const line=rows[index],slot=offers[index];
      const subtotal=rows.length>0&&index===rows.length;
      return <tr key={index} className={(index%2?'regions-striped ':'')+(subtotal?'regions-subtotal':'')}>
        {line?<OrderCells market={market.title} line={line} options={options} saved={currentLines.get(line.id)} mode={mode}/>:
          subtotal?<TotalCells label={market.title+' broadcast total'} rows={rows}/>:
          <><th className="regions-market-col" scope="row">{index===0?market.title:''}</th><td colSpan={orderColumns.length-1}>
            {index===0&&(mode==='proposed'&&!proposalRevision?'No saved Frankie proposal.':
              !orderId?'No saved market order.':market.digital?'No broadcast placements.':'No saved broadcast placements.')}
          </td></>}
        {slot?<RankedCells slot={slot} useSlotIds={!!options?.slotCatalogRevision}/>:<td className="regions-split" colSpan={rankedColumns.length}>
          {index===0&&(error?<>{error} <button type="button" onClick={()=>retry(n=>n+1)}>Retry</button></>:
            options?['No ranked slots with estimated impressions.',options.unavailable.length&&'Research unavailable for '+options.unavailable.join(' and ')+'.'].filter(Boolean).join(' '):
              orderId?'Loading ranked slots…':'No saved market order.')}
        </td>}
        {index===0&&<td rowSpan={rowCount} className="regions-rationale">
          {rationale&&orderId?<div className="regions-rationale-scroll" tabIndex={0} role="region" aria-label={market.title+' full Frankie rationale'}>
            {stale&&<p>This report covers current revision {rationale.currentRevision} and proposal revision {rationale.draftRevision}. The orders have since changed.</p>}
            <RationaleSheetAction key={rationale.createdAt} reference={{campaign,market:id,order:orderId}} savedAt={rationale.createdAt}/>
            <ComparisonReport market={market.title} comparison={rationale.comparison} rationale={rationale}/>
          </div>:<span>Frankie hasn’t saved a rationale for this market.</span>}
        </td>}
      </tr>;
    })}
  </tbody>;
}

export default function RegionsSheet({campaign,name,year,market,mode,onClose}:{
  campaign:string;name:string;year:number;market:string;mode:RegionsMode;onClose:()=>void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const scroller=useRef<HTMLDivElement>(null);
  const [selected,setSelected]=useState(market);
  const [data,setData]=useState<Awaited<ReturnType<typeof readRegions>>>();
  const markets=data?.markets;
  useEffect(()=>{
    dialog.current?.showModal();
    let active=true;
    readRegions(campaign,market).then(result=>{if(active)setData(result);}).catch(()=>{
      if(active)setData({error:'Unable to open Regions.'});
    });
    return ()=>{active=false;};
  },[campaign,market]);

  useEffect(()=>{
    const root=scroller.current;
    const row=document.getElementById('regions-market-'+selected);
    const header=root?.querySelector('thead');
    if(root&&row&&header) root.scrollTop+=row.getBoundingClientRect().top-root.getBoundingClientRect().top-header.offsetHeight;
  },[markets,selected]);

  function showColumns(index:number) {
    const root=scroller.current;
    const headings=root?.querySelectorAll('.regions-columns > th');
    if(!root||!headings?.length)return;
    if(index===0) root.scrollLeft=0;
    else root.scrollLeft+=headings[index].getBoundingClientRect().left-root.getBoundingClientRect().left-headings[0].getBoundingClientRect().width;
  }

  const region=data?.region;
  const totals=markets?.flatMap(item=>mode==='current'?item.current:item.proposed)??[];
  return createPortal(<dialog ref={dialog} className="regions-sheet" aria-label="Regions spreadsheet" onClose={onClose}>
    <header className="regions-toolbar">
      <form method="dialog"><button>← Back to market order</button></form>
      {markets&&<label>Jump to market <select value={selected} onChange={event=>setSelected(event.target.value)}>
        {markets.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>}
      <button type="button" onClick={()=>showColumns(0)}>← Order columns</button>
      <button type="button" onClick={()=>showColumns(orderColumns.length)}>Ranked slots →</button>
      <button type="button" onClick={()=>showColumns(columns.length-1)}>Rationale →</button>
    </header>
    {!data&&<p role="status">Opening the regional spreadsheet…</p>}
    {data?.error&&<p role="alert">{data.error}</p>}
    <div className="regions-scroll" ref={scroller} role="region" aria-label={region?region+' market orders':'Regional market orders'} tabIndex={0}>
      {markets&&<table className="regions-grid" style={{width:widths.reduce((sum,width)=>sum+width,0)}}>
        <colgroup>{widths.map((width,index)=><col key={index} style={{width}}/>)}</colgroup>
        <thead>
          <tr className="regions-title"><td colSpan={columns.length}><h2>{name} / {region} broadcast rates · {modeLabel[mode]}</h2></td></tr>
          <tr className="regions-note"><td colSpan={columns.length}><span>Original and negotiated rates come from the rep. Order rates and quantities reflect the saved order shown above.</span></td></tr>
          <tr className="regions-note"><td colSpan={columns.length}><span>Ranked by estimated impressions per spot, up to 15 TV and 15 radio per market. Use the comparable {year-1} paid rate as the target when the {year} price increased and approval is pending.</span></td></tr>
          <tr className="regions-columns">{columns.map((column,index)=><th key={index} scope="col"
            className={index===0?'regions-market-col':index===4?'regions-negotiated':index===orderColumns.length?'regions-split':''}>{column}</th>)}</tr>
        </thead>
        {markets.map(item=><MarketSection key={item.id} market={item} mode={mode} campaign={campaign} selected={item.id===selected} scroller={scroller}/>)}
        <tfoot><tr className="regions-subtotal"><TotalCells label="All active buys" rows={totals}/><td colSpan={rankedColumns.length+1}/></tr></tfoot>
      </table>}
    </div>
    {region&&<footer className="regions-tab">{region} rates</footer>}
  </dialog>,document.body);
}

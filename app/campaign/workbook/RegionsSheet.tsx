'use client';

import {useCallback,useEffect,useRef,useState,type RefObject} from 'react';
import {createPortal} from 'react-dom';
import type {PublishedRationale} from '@/lib/order-assistant/regional-sheet-layout';
import {ComparisonReport} from './OrderRationale';
import RationaleSheetAction from './RationaleSheetAction';
import {publishMidRationales} from './regional-sheet-actions';
import {columns,documentedNegotiatedRate,formatImpressionsPerSpot,midOrderHeadings,midOrderPriceNote,midOrderWidths,midRankedHeadings,midRankedWidths,modeLabel,
  negotiationColumns,negotiationImpressionColumns,negotiationOrange,negotiationWidths,orderColumns,paidRateNote,placementPricing,rankDescription,
  rankedAgreements,rankedHours,rankLabel,rankedColumns,rankedPanels,rankedProgram,rankedQuote,rankedCpms,widths,type RegionsMode,type RegionsTab} from './regions-grid';
import {readRegions} from './regions-actions';
import {readMidSpreadsheet,readRegionalNegotiations,refreshRegionalOrderGrids} from './regional-order-actions';
import {negotiationLabel,negotiationReason,rateIncrease,type RankedSlot,type RegionsLine,type RegionsMarket,type RegionsOffers} from './regions-data';
import {money} from './model';
import './regions-sheet.css';

export type {RegionsTab} from './regions-grid';
const price=(value:number|null|undefined)=>value==null?'':money(value);
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});

function OrderCells({market,line,options,saved,mode,mid}:{
  market:string;line:RegionsLine;options?:RegionsOffers;saved?:RegionsLine;mode:RegionsMode;mid:boolean;
}) {
  const details=placementPricing(line,options,saved,mode);
  const {original,negotiated,prior,target}=details;
  const documented=documentedNegotiatedRate(line);
  return <>
    <th className="regions-market-col" scope="row">{market}</th>
    <td><strong>{line.station}</strong></td><td>{details.program}</td>
    {mid?<>
      <td className="regions-numeric">{price(details.repQuote)}</td>
      <td className="regions-numeric" title={paidRateNote(prior,details.priorSource,!!details.priorLabel)}>{price(prior)}</td>
      <td className={documented==null?'regions-numeric':'regions-numeric regions-negotiated'}>{price(documented)}</td>
    </>:<>
      <td className="regions-numeric">{price(original)}</td>
      <td className={negotiated==null?'regions-numeric':'regions-numeric regions-negotiated'}>{price(negotiated)}</td>
      <td className="regions-numeric regions-order-rate">{price(line.rate)}</td>
    </>}
    <td className="regions-numeric">{line.quantity==null?'':number.format(line.quantity)}</td>
    <td className="regions-numeric">{price(line.total)}</td>
    <td>{details.quotedHours}</td><td>{details.agreedHours}</td>
    <td title={details.source}>{details.sourceLabel}</td>
    <td title={details.locator}>{details.file}</td>
    {!mid&&<><td className="regions-numeric" title={details.priorSource??'Comparable paid rate unavailable'}>
      {price(prior)||details.priorLabel}
    </td>
    <td className={target===null?'regions-numeric':'regions-numeric regions-target'}>
      {target!==null?price(target):details.targetLabel}
    </td></>}
  </>;
}

function RankedCells({slot,useSlotIds,mid,agreed}:{slot:RankedSlot;useSlotIds:boolean;mid:boolean;agreed?:number}) {
  const style=slot.needsNegotiation?{backgroundColor:negotiationOrange}:undefined;
  const marker=slot.needsNegotiation?'Needs negotiation':undefined;
  const quote=rankedQuote(slot);
  const cpms=rankedCpms(slot);
  return <>
    <td className="regions-split" style={style}><strong>{rankLabel(slot)}</strong>{marker&&<small title={negotiationReason(slot)}>{marker}</small>}</td>
    <td style={style}><strong>{slot.station}</strong></td><td style={style}>{rankedProgram(slot)}</td>
    <td style={style} className="regions-numeric">{slot.audience==null?'—':number.format(slot.audience)}</td>
    {mid?<>
      <td style={style} className="regions-numeric" title={quote.note}>{price(quote.rate)}</td>
      <td style={style} className="regions-numeric" title={cpms.submittedNote}>{price(cpms.submitted)}</td>
      <td style={style} className="regions-numeric" title={paidRateNote(slot.priorRate,slot.priorRateSource,useSlotIds&&!slot.slotId)}>
        {price(slot.priorRate)}
      </td>
      <td style={style} className="regions-numeric" title={cpms.priorNote}>{price(cpms.prior)}</td>
      <td style={style} className="regions-numeric">{price(agreed)}</td>
    </>:<>
    <td style={style} className="regions-numeric" title={slot.priorRateSource??'Comparable paid rate unavailable'}>
      {price(slot.priorRate)||(!slot.slotId&&useSlotIds?'Review slot link':'')}
    </td>
    <td style={style} className="regions-numeric">{price(slot.rate)}</td>
    <td style={style}/>
    <td style={style} className="regions-numeric">{price(slot.quote)}</td>
    </>}
    <td style={style}>{rankedHours(slot)}</td>
  </>;
}

function TotalCells({label,rows,orderCount}:{label:string;rows:RegionsLine[];orderCount:number}) {
  const spots=rows.reduce((sum,line)=>sum+(line.quantity??0),0);
  const subtotal=rows.reduce((sum,line)=>sum+(line.total??0),0);
  return <>
    <th colSpan={6} scope="row">{label}</th>
    <td className="regions-numeric">{number.format(spots)}{rows.some(line=>line.quantity==null)?' + TBD':''}</td>
    <td className="regions-numeric">{money(subtotal)}{rows.some(line=>line.total==null)?' + TBD':''}</td>
    <td colSpan={orderCount-8}/>
  </>;
}

function useMarketOffers(market:RegionsMarket,mode:RegionsMode,campaign:string,visible:boolean) {
  const [options,setOptions]=useState<RegionsOffers>();
  const [error,setError]=useState('');
  const [attempt,retry]=useState(0);
  const {id,orderId,currentRevision,proposalRevision}=market;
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
  return {options,error,retry:()=>retry(n=>n+1)};
}

function MarketSection({market,mode,campaign,selected,scroller,mid,orderCount,tvCount,radioCount,published,loadingPublished,publishedError,onPublished}:{
  market:RegionsMarket;mode:RegionsMode;campaign:string;selected:boolean;scroller:RefObject<HTMLDivElement|null>;
  mid:boolean;orderCount:number;tvCount:number;radioCount:number;published?:PublishedRationale;loadingPublished:boolean;
  publishedError?:string;onPublished:()=>void;
}) {
  const section=useRef<HTMLTableSectionElement>(null);
  const [visible,setVisible]=useState(false);
  const {id,orderId,currentRevision,rationale,proposalRevision}=market;
  const {options,error,retry}=useMarketOffers(market,mode,campaign,visible||selected);
  useEffect(()=>{
    const element=section.current;
    if(!element||visible) return;
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)) setVisible(true);
    },{root:scroller.current});
    observer.observe(element);
    return ()=>observer.disconnect();
  },[scroller,visible]);
  const rows=mode==='current'?market.current:market.proposed;
  const agreement=rankedAgreements(rows,mode==='current'?options?.orderPricing:options?.proposalPricing);
  const {tv,radio}=rankedPanels(options);
  const rowCount=Math.max(rows.length+1,tv.length,radio.length);
  const report=published??rationale;
  const stale=report&&(report.currentRevision!==currentRevision||report.draftRevision!==proposalRevision);
  const currentLines=new Map(market.current.map(line=>[line.id,line]));
  return <tbody ref={section} id={'regions-market-'+id} className={selected?'regions-selected':undefined}>
    {Array.from({length:rowCount},(_,index)=>{
      const line=rows[index];
      const subtotal=rows.length>0&&index===rows.length;
      return <tr key={index} className={(index%2?'regions-striped ':'')+(subtotal?'regions-subtotal':'')}>
        {line?<OrderCells market={market.title} line={line} options={options} saved={currentLines.get(line.id)} mode={mode} mid={mid}/>:
          subtotal?<TotalCells label={market.title+' broadcast total'} rows={rows} orderCount={orderCount}/>:
          <><th className="regions-market-col" scope="row">{index===0?market.title:''}</th><td colSpan={orderCount-1}>
            {index===0&&(mode==='proposed'&&!proposalRevision?'No saved Frankie proposal.':
              !orderId?'No saved market order.':market.digital?'No broadcast placements.':'No saved broadcast placements.')}
          </td></>}
        {([['TV',tv],['Radio',radio]] as const).map(([medium,picks])=>picks[index]?
          <RankedCells key={medium} slot={picks[index]} useSlotIds={!!options?.slotCatalogRevision} mid={mid} agreed={agreement(picks[index])}/>:
          <td key={medium} className="regions-split" colSpan={medium==='TV'?tvCount:radioCount}>
            {index===0&&(error?<>{error} {medium==='TV'&&<button type="button" onClick={retry}>Retry</button>}</>:
              options?options.unavailable.includes(medium)?medium+' research unavailable.':
                medium==='Radio'&&options.radioSubmissions?.length?'See Radio submissions for quoted rates and dates.':'No ranked '+medium+' slots with estimated impressions.':
                orderId?'Loading '+medium+' slots…':'No saved market order.')}
          </td>)}
        {index===0&&<td rowSpan={rowCount} className="regions-rationale">
          {report||loadingPublished||publishedError?<div className="regions-rationale-scroll" tabIndex={0} role="region" aria-label={market.title+' full Frankie rationale'}>
            {loadingPublished&&!published&&<p role="status">Loading the published rationale…</p>}
            {publishedError&&!published&&<p role="status">{publishedError}{rationale&&' Showing the rationale saved in the app.'}</p>}
            {published&&!stale&&<p>Published comparison · Current order {published.currentRevision} · Frankie Draft {published.draftRevision}</p>}
            {stale&&<p>This report covers current revision {report.currentRevision} and proposal revision {report.draftRevision}. The orders have since changed.</p>}
            {rationale&&orderId&&<RationaleSheetAction key={rationale.createdAt} reference={{campaign,market:id,order:orderId}}
              savedAt={rationale.createdAt} onPublished={onPublished}/>}
            {report&&(!loadingPublished||published)&&<ComparisonReport market={market.title} comparison={report.comparison}
              rationale={rationale} published={published} planned={mid}/>}
          </div>:<span>Frankie hasn’t saved a rationale for this market.</span>}
        </td>}
      </tr>;
    })}
  </tbody>;
}

function RadioSubmissions({market,campaign}:{market:RegionsMarket;campaign:string}) {
  const {options,error,retry}=useMarketOffers(market,'current',campaign,true);
  if(!market.orderId||!market.currentRevision)return <p>The market has no saved broadcast order.</p>;
  if(error)return <p role="alert">{error} <button type="button" onClick={retry}>Retry</button></p>;
  if(!options)return <p role="status">Loading {market.title} radio submissions…</p>;
  if(options.unavailable.includes('Radio'))return <p role="alert">Radio research unavailable.</p>;
  const submissions=options.radioSubmissions??[];
  if(!submissions.length)return <p>No priced radio submissions are indexed for {market.title}.</p>;
  const headings=['Station','Quoted rotation','Quoted dates','Price / spot','Submitted audience','Submission','Review'];
  return <table className="regions-grid regions-radio-submissions">
    <thead>
      <tr className="regions-title"><td colSpan={headings.length}><h2>{market.title} radio submissions</h2></td></tr>
      <tr className="regions-columns">{headings.map(heading=><th key={heading} scope="col">{heading}</th>)}</tr>
    </thead>
    <tbody>{submissions.map((row,index)=><tr key={row.id} className={index%2?'regions-striped':undefined}>
      <th scope="row">{row.station}</th>
      <td>{row.daypart}{row.duration&&<small>{row.duration}</small>}</td>
      <td>{row.quoteStart&&row.quoteEnd?row.quoteStart+' – '+row.quoteEnd:'Dates to confirm'}</td>
      <td className="regions-numeric">{price(row.rate)}</td>
      <td>{row.audience==null?'—':number.format(row.audience)+' '+row.audienceMetric}
        {row.basis&&row.audience!=null&&<small>{row.basis}</small>}</td>
      <td>{/^[a-f0-9-]{36}$/i.test(row.sourceId)?
        <a href={'/api/research/files/download?id='+encodeURIComponent(row.sourceId)}>{row.sourceName}</a>:row.sourceName}
        {row.sourceType&&<small>{row.sourceType}</small>}</td>
      <td>{row.reasons.length?row.reasons.join(' '):row.ranked?'In ranked radio slots':'Available for review'}</td>
    </tr>)}</tbody>
  </table>;
}

type NegotiationSnapshot=Awaited<ReturnType<typeof readRegionalNegotiations>>;
function NegotiationTable({region,year,data}:{region:string;year:number;data:NegotiationSnapshot}) {
  const showCpms=region==='Mid';
  const showColumn=(_:unknown,index:number)=>!showCpms||index!==negotiationImpressionColumns[1];
  const headings=negotiationColumns(year,showCpms).filter(showColumn);
  const widths=negotiationWidths(showCpms).filter(showColumn);
  if(data.error)return <p role="alert">{data.error}</p>;
  return <table className="regions-grid" style={{width:widths.reduce((sum,width)=>sum+width,0)}}>
    <colgroup>{widths.map((width,index)=><col key={index} style={{width}}/>)}</colgroup>
    <thead>
      <tr className="regions-title"><td colSpan={headings.length}><h2>{region} broadcast negotiations</h2></td></tr>
      <tr className="regions-columns">{headings.map((heading,index)=><th key={heading} scope="col"
        className={index===0?'regions-market-col':undefined}>{heading}</th>)}</tr>
    </thead>
    {data.markets?.map(market=><tbody key={market.id} id={'regions-market-'+market.id}>
      {market.picks.map(slot=>{
        const cpms=rankedCpms(slot);
        return <tr key={slot.id} className={slot.reviewOnly?'regions-radio-quote-review':'regions-negotiation-pick'}
          style={{backgroundColor:slot.reviewOnly||slot.renewal?'#e7eff9':negotiationOrange}}>
          <th className="regions-market-col" scope="row">{market.title}</th><td>{slot.medium}</td><td title={negotiationReason(slot)}>{negotiationLabel(slot)}</td>
          <td>{slot.station}</td><td>{rankedProgram(slot)}</td><td>{slot.slot||'—'}</td>
          <td className="regions-numeric" title={slot.radioRankingBasis}>{slot.audience==null?'—':number.format(slot.audience)}</td>
          <td className="regions-numeric" title={slot.priorRateSource}>{price(slot.priorRate)||'—'}</td>
          <td className="regions-numeric">{price(slot.rate)||'—'}</td>
          <td className="regions-numeric">{slot.reviewOnly?'':price(rateIncrease(slot))}</td>
          {showCpms&&<>
            <td className="regions-numeric">{formatImpressionsPerSpot(cpms.submittedImpressions)}</td>
            <td className="regions-numeric" title={cpms.submittedNote}>{price(cpms.submitted)}</td>
            <td className="regions-numeric" title={cpms.priorNote}>{price(cpms.prior)}</td>
            <td className="regions-numeric">{slot.reviewOnly?'':price(cpms.increase)}</td>
          </>}
          <td>{slot.repContact?.firm}</td><td>{slot.repContact?.name}</td>
          <td>{slot.repContact?.email&&<a href={'mailto:'+slot.repContact.email}>{slot.repContact.email}</a>}</td>
          {showCpms&&<><td>{slot.radioQuoteDates}</td><td>{slot.radioQuoteStatus}</td></>}
        </tr>;
      })}
      {(!market.picks.length||!!market.unavailable.length||market.error)&&<tr>
        <th className="regions-market-col" scope="row">{market.title}</th>
        <td colSpan={headings.length-1}>{market.error?'Unable to load this market.':market.unavailable.length?
          market.unavailable.join(' and ')+' research unavailable.':'No flagged picks.'}</td>
      </tr>}
    </tbody>)}
  </table>;
}

export default function RegionsSheet({campaign,name,year,market,initialTab,onClose}:{
  campaign:string;name:string;year:number;market:string;initialTab:RegionsTab;onClose:()=>void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const scroller=useRef<HTMLDivElement>(null);
  const [selected,setSelected]=useState(market);
  const [tab,setTab]=useState(initialTab);
  const negotiating=tab==='negotiations';
  const reviewingRadio=tab==='radio-submissions';
  const mode=tab==='proposed'?'proposed':'current';
  const [data,setData]=useState<Awaited<ReturnType<typeof readRegions>>>();
  const [negotiationData,setNegotiationData]=useState<NegotiationSnapshot>();
  const [refreshVersion,setRefreshVersion]=useState(0);
  const markets=data?.markets;
  const mid=data?.region==='Mid';
  const orderCount=mid?midOrderWidths.length:orderColumns.length;
  const tvCount=mid?midRankedWidths[0].length:rankedColumns.length;
  const radioCount=mid?midRankedWidths[1].length:rankedColumns.length;
  const headings=mid?[...midOrderHeadings(year),...midRankedHeadings(year,'TV'),...midRankedHeadings(year,'Radio'),columns.at(-1)!]:columns;
  const gridWidths=mid?[...midOrderWidths,...midRankedWidths.flat(),widths.at(-1)!]:widths;
  const [sheetLinks,setSheetLinks]=useState<Awaited<ReturnType<typeof readMidSpreadsheet>>['links']>();
  const [published,setPublished]=useState<Record<string,PublishedRationale>>();
  const [publishedError,setPublishedError]=useState<string>();
  const [publicationVersion,setPublicationVersion]=useState(0);
  const readPublication=useCallback(()=>setPublicationVersion(version=>version+1),[]);
  const [sheetFeedback,setSheetFeedback]=useState('');
  const [refreshing,setRefreshing]=useState(false);
  const [publishing,setPublishing]=useState(false);
  const modeSheet=reviewingRadio?undefined:sheetLinks?.[tab];
  const sheetUrl=modeSheet?.markets[selected.replaceAll('-','_')]??modeSheet?.url;
  useEffect(()=>{
    if(!mid)return;
    let active=true;
    readMidSpreadsheet(campaign,market).then(result=>{
      if(active){
        setSheetLinks(result.links);
        setPublished(result.rationales??{});
        setPublishedError(result.rationaleError??result.error);
        if(result.error)setSheetFeedback(result.error);
      }
    }).catch(()=>{
      if(active){
        setPublished({});
        setPublishedError('Unable to read the published Mid rationales.');
        setSheetFeedback('Unable to verify the Mid Google Sheet tabs.');
      }
    });
    return ()=>{active=false;};
  },[campaign,mid,market,publicationVersion]);

  async function refreshSheets(){
    setRefreshing(true);
    setSheetFeedback('');
    try{
      const scope=negotiating?'negotiations':reviewingRadio?'all':'orders';
      const result=await refreshRegionalOrderGrids(campaign,selected,scope);
      if(result.error)setSheetFeedback(result.error);
      else {setSheetLinks(result.value);setSheetFeedback(negotiating?
        'Mid Negotiations tab updated.':reviewingRadio?'Mid order and negotiation tabs updated.':'Mid order tabs updated.');}
    }catch{
      setSheetFeedback('Unable to confirm the Mid Google Sheet refresh.');
    }finally{setRefreshing(false);}
  }
  async function publishRationales(){
    setPublishing(true);
    setSheetFeedback('');
    try{
      const result=await publishMidRationales(campaign,selected);
      setSheetFeedback(result.error??`Published ${result.value?.count??0} Mid market rationales and charts.`);
      if(result.value)readPublication();
    }catch{
      setSheetFeedback('Unable to confirm the Mid rationale publication.');
    }finally{setPublishing(false);}
  }
  useEffect(()=>{
    dialog.current?.showModal();
    let active=true;
    readRegions(campaign,market).then(result=>{if(active)setData(result);}).catch(()=>{
      if(active)setData({error:'Unable to open Regions.'});
    });
    return ()=>{active=false;};
  },[campaign,market]);

  useEffect(()=>{
    if(!negotiating)return;
    let active=true;
    setNegotiationData(undefined);
    readRegionalNegotiations(campaign,market).then(result=>{if(active)setNegotiationData(result);}).catch(()=>{
      if(active)setNegotiationData({error:'Unable to load negotiation picks.'});
    });
    return ()=>{active=false;};
  },[campaign,market,negotiating,refreshVersion]);

  useEffect(()=>{if(scroller.current)scroller.current.scrollLeft=0;},[tab]);

  useEffect(()=>{
    const root=scroller.current;
    const row=document.getElementById('regions-market-'+selected);
    const header=root?.querySelector('thead');
    if(root&&row&&header) root.scrollTop+=row.getBoundingClientRect().top-root.getBoundingClientRect().top-header.offsetHeight;
  },[markets,negotiationData,selected,tab]);

  function showColumns(index:number) {
    const root=scroller.current;
    const headings=root?.querySelectorAll('.regions-columns > th');
    if(!root||!headings?.length)return;
    if(index===0) root.scrollLeft=0;
    else root.scrollLeft+=headings[index].getBoundingClientRect().left-root.getBoundingClientRect().left-headings[0].getBoundingClientRect().width;
  }

  const region=data?.region;
  const selectedMarket=markets?.find(item=>item.id===selected);
  const totals=markets?.flatMap(item=>mode==='current'?item.current:item.proposed)??[];
  return createPortal(<dialog ref={dialog} className="regions-sheet" aria-label="Regions spreadsheet" onClose={onClose}>
    <header className="regions-toolbar">
      <form method="dialog"><button>← Back to market order</button></form>
      {markets&&<label>Jump to market <select value={selected} onChange={event=>setSelected(event.target.value)}>
        {markets.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>}
      {!negotiating&&!reviewingRadio&&<><button type="button" onClick={()=>showColumns(0)}>← Order columns</button>
      <button type="button" onClick={()=>showColumns(orderCount)}>TV slots →</button>
      <button type="button" onClick={()=>showColumns(orderCount+tvCount)}>Radio slots →</button>
      <button type="button" onClick={()=>showColumns(headings.length-1)}>Rationale →</button></>}
      {negotiating&&<button type="button" onClick={()=>setRefreshVersion(value=>value+1)} disabled={!negotiationData}>Refresh picks</button>}
      {sheetUrl&&<a className="regions-google-sheet" href={sheetUrl} target="_blank" rel="noreferrer">Open Google Sheet</a>}
      {region==='Mid'&&<button type="button" onClick={refreshSheets} disabled={refreshing||publishing}>
        {refreshing?'Refreshing Google Sheet…':'Refresh Google Sheet'}
      </button>}
      {region==='Mid'&&tab==='proposed'&&<button type="button" onClick={publishRationales} disabled={refreshing||publishing}>
        {publishing?'Publishing Mid rationales…':'Publish Mid rationales'}
      </button>}
      {sheetFeedback&&<span role="status">{sheetFeedback}</span>}
    </header>
    {!data&&<p role="status">Opening the regional spreadsheet…</p>}
    {data?.error&&<p role="alert">{data.error}</p>}
    <div id="regions-tab-panel" className="regions-scroll" ref={scroller} role="tabpanel" aria-labelledby={'regions-tab-'+tab} tabIndex={0}>
      {negotiating&&(negotiationData&&region?<NegotiationTable region={region} year={year} data={negotiationData}/>:
        <p role="status">Loading negotiation picks…</p>)}
      {reviewingRadio&&selectedMarket&&<RadioSubmissions key={selectedMarket.id} market={selectedMarket} campaign={campaign}/>}
      {!negotiating&&!reviewingRadio&&markets&&<table className="regions-grid" style={{width:gridWidths.reduce((sum,width)=>sum+width,0)}}>
        <colgroup>{gridWidths.map((width,index)=><col key={index} style={{width}}/>)}</colgroup>
        <thead>
          <tr className="regions-title"><td colSpan={headings.length}><h2>{name} / {region} broadcast rates · {modeLabel[mode]}</h2></td></tr>
          <tr className="regions-note"><td colSpan={headings.length}><span>{mid?midOrderPriceNote(year):
            'Original and negotiated rates come from the rep. Order rates and quantities reflect the saved order shown above.'}</span></td></tr>
          <tr className="regions-note"><td colSpan={headings.length}><span>{rankDescription}{!mid&&
            ` Use the comparable ${year-1} paid rate as the target when the ${year} price increased and approval is pending.`}</span></td></tr>
          <tr className="regions-columns">{headings.map((column,index)=><th key={index} scope="col"
            className={index===0?'regions-market-col':index===(mid?5:4)?'regions-negotiated':
              index===orderCount||index===orderCount+tvCount?'regions-split':''}>{column}</th>)}</tr>
        </thead>
        {markets.map(item=><MarketSection key={item.id} market={item} mode={mode} campaign={campaign} selected={item.id===selected} scroller={scroller}
          mid={mid} orderCount={orderCount} tvCount={tvCount} radioCount={radioCount} published={published?.[item.id]} loadingPublished={mid&&!published}
          publishedError={publishedError} onPublished={readPublication}/>)}
        <tfoot><tr className="regions-subtotal"><TotalCells label="All active buys" rows={totals} orderCount={orderCount}/><td colSpan={tvCount+radioCount+1}/></tr></tfoot>
      </table>}
    </div>
    <footer className="regions-tabs" role="tablist" aria-label="Spreadsheet tabs" onKeyDown={event=>{
      const buttons=[...event.currentTarget.querySelectorAll<HTMLButtonElement>('button')];
      const index=buttons.findIndex(button=>button===event.target);
      const next=event.key==='ArrowRight'?(index+1)%buttons.length:event.key==='ArrowLeft'?(index+buttons.length-1)%buttons.length:
        event.key==='Home'?0:event.key==='End'?buttons.length-1:-1;
      if(next<0)return;
      event.preventDefault();
      buttons[next].focus();
      buttons[next].click();
    }}>
      {([['current','Current Order'],['proposed','Frankie Draft'],['negotiations','Negotiations'],['radio-submissions','Radio submissions']] as const).map(([id,label])=>
        <button type="button" key={id} id={'regions-tab-'+id} role="tab" aria-selected={tab===id}
          aria-controls="regions-tab-panel" tabIndex={tab===id?0:-1} onClick={()=>setTab(id)}>{label}</button>)}
    </footer>
  </dialog>,document.body);
}

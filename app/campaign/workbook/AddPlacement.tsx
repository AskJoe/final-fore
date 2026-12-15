'use client';
import {useEffect,useRef,useState} from 'react';
import {flightDays,money,newLine,placementValid,type Market,type Placement} from './model';
import type {ResearchRow,marketBroadcastHistory} from '@/lib/orders/sources';

import type {PickRow} from './picker';
import type {HistoryData} from './picker-history';
import {continuousWindow,spring} from './spring';
import {ratings} from './ratings';
import PlacementPicker from './PlacementPicker';
function iso(text?:string){
 if(!text||!Number.isFinite(Date.parse(text)))return '';
 const d=new Date(text);
 return /^\d{4}-/.test(text)?text:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
async function choices(scope:string,id:string,group:string,historical:boolean,signal:AbortSignal){
 const params=new URLSearchParams(scope);
 params.set('marketId',id);
 const broadcast=group!=='Digital';
 const history=historical&&broadcast;
 params.set('view',history?'market-history':'research');
 if(history)params.set('media',group);
 else {params.set('sheet',broadcast?group.toLowerCase():'station-history');if(broadcast)params.set('avails','1')}
 const out:PickRow[]=[];
 for(let page=1;;page++){
  params.set('page',String(page));
  const response=await fetch('/api/orders?'+params,{signal});
  if(!response.ok)throw Error('Research unavailable');
  const result=await response.json();
  if(history){
   for(const v of (result as ReturnType<typeof marketBroadcastHistory>).vendors){
    for(const l of v.lines){
     if(l.marketId!==id||l.trade||!l.program)continue;
     const placement=[l.station,l.program].filter(Boolean).join(' · ');
     const prior=l.rate&&l.quantity&&l.amount===l.rate*l.quantity?' · '+money(l.rate)+'/spot':'';
     out.push({station:l.station,show:l.program,period:String(l.referenceYear),format:l.format,
      displayCPM:prior&&l.impressions&&l.amount?l.amount*10/l.impressions:0,priorRate:prior?l.rate??0:0,priorAudience:l.quantity&&l.impressions?l.impressions/l.quantity:0,
      vendor:v.name||l.station,placement,label:placement+prior,terms:'Prior order · '+l.referenceYear+prior+' · enter current rate',days:l.days});
    }
   }
   break;
  }
  for(const r of result.rows as ResearchRow[]){
   if(r.marketId!==id)continue;
   const options=r.periods?.length?r.periods:r.line?[{line:r.line,label:''}]:[];
   for(const {line:l,label} of options){
    if(l.media!==group||l.marketId!==id||l.noCharge)continue;
    const vendor=r.firm||l.station;
    const placement=[l.station!==vendor?l.station:'',l.program].filter(Boolean).join(' · ');
    if(!placement||!vendor)continue;
    if(!broadcast){
     if(/weather/i.test(placement))continue;
     out.push({vendor,placement,displayCPM:(l.cpm||0)/100,label:placement,terms:'Prior vendor order · enter current pricing',format:l.format,days:l.days});
     continue;
    }
    if(!l.rate||l.rate<=0)continue;
    const source=[l.source?.label,l.source?.locator].filter(Boolean).join(' · ');
    out.push({station:l.station,show:l.program,vendor,placement,rate:l.rate,displayCPM:l.audience?0:(l.reportedCpm||l.cpm||0)/100,audience:l.audience??0,days:l.days,format:l.format,
     label:placement+' · '+(label||money(l.rate)+'/spot')+(l.start&&!label?' · '+l.start+' to '+l.end:''),
     terms:'Submitted · '+money(l.rate)+'/spot · '+source,from:l.start,through:l.end});
   }
  }
  if(page>=result.pageCount||!result.rows.length)break;
 }
 return out;
}

export default function AddPlacement({market,group,scope,left,close,add}:{
 market:Market;group:string;scope:string;left:number;close:()=>void;add:(p:Placement)=>void
}){
 const dialog=useRef<HTMLDialogElement>(null);
 const digital=group==='Digital';
 const rows=market.lines.filter(l=>l.group===group);
 const first=rows[0]??market.lines[0];
 const blank:Placement={group,vendor:'',placement:'',start:iso(first.start),end:iso(first.end),days:'',format:'',terms:'Manual entry',rate:0,amount:0,net:false,cpm:0,audience:0,weeks:''};
 const [draft,set]=useState(blank);
 const [customDays,overrideDays]=useState<string>();
 const autoDays=flightDays(draft.start,draft.end,draft.days);
 const p={...draft,days:customDays??autoDays};
 const [program,pickProgram]=useState('');
 const [remote,setRemote]=useState<PickRow[]>([]),[loading,load]=useState(false),[error,fail]=useState(false);
 const [source,select]=useState(digital?(rows.length?'Worksheet':'Prior orders'):'Station quotes');
 const [attempt,retry]=useState(0);
 const year=Number(new URLSearchParams(scope).get('year'));
 const [history,setHistory]=useState<HistoryData|null>();
 useEffect(()=>{
  if(digital)return;
  const a=new AbortController();
  const params=new URLSearchParams(scope);
  params.set('marketId',market.id);
  params.set('view','broadcast-comparisons');
  setHistory(undefined);
  Promise.all([
   choices(scope,market.id,group,true,a.signal),
   fetch('/api/orders?'+params,{signal:a.signal}).then(r=>{
    if(!r.ok)throw Error('Comparison unavailable');
    return r.json();
   })
  ]).then(([orders,reviewed])=>{
   if(!a.signal.aborted)setHistory({orders,reviewed,market:market.id,media:group,year});
  }).catch(()=>{if(!a.signal.aborted)setHistory(null)});
  return ()=>a.abort();
 },[scope,market.id,group,year,digital,attempt]);
 const manual=source==='Manual';
 const local=source==='Worksheet';
 const rawOptions:PickRow[]=local?rows.filter(l=>digital||l.simple).map(l=>({
  station:!digital?l.placement.match(/^[KW][A-Z0-9]{2,5}(?:-[A-Z0-9]+)?\b/)?.[0]:'',show:digital?l.placement:l.placement.split(' · ').slice(1).join(' · ')||l.placement,
  basis:digital?(l.gross?'Gross':'Net'):'',displayCPM:l.imps?(l.gross||l.net)*10/l.imps:0,
  vendor:l.vendor,placement:l.placement,label:l.placement+(l.rate?' · '+money(l.rate)+'/spot':''),
  start:iso(l.start),end:iso(l.end),days:l.days,format:digital?l.schedule:'',weeks:l.weeks,
  terms:'Worksheet · '+l.terms,rate:l.rate,audience:l.spots&&l.imps&&Number.isInteger(l.imps/l.spots)?l.imps/l.spots:0,
  net:!l.gross,cpm:l.fixedCPM??0
 })):remote;
 const options=local&&!digital&&market.id.startsWith('epic3-')?remote:rawOptions;
 useEffect(()=>{const d=dialog.current!;d.showModal();return ()=>d.close()},[]);
 useEffect(()=>{
  if(manual||(local&&(digital||!market.id.startsWith('epic3-'))))return;
  const a=new AbortController();setRemote([]);load(true);fail(false);
  (local?Promise.resolve(rawOptions):choices(scope,market.id,group,source==='Prior orders',a.signal)).then(async list=>{
   if(digital||!market.id.startsWith('epic3-')||source==='Prior orders'||!list.length)return list;
   const stations=[...new Set(list.map(o=>o.station?.match(/^[A-Z0-9]{2,8}\b/)?.[0]||'').filter(Boolean))];
   const data=stations.length?(await ratings(market.id,stations)).data:[];
   return list.map(o=>{
    const placement=o.placement.startsWith(o.station||'')?o.placement:o.station+' · '+o.placement;
    const r=spring(data,year,{group,placement,gross:o.rate||0,spots:1});
    return {...o,placement,terms:r.basis+' · '+o.terms,basis:r.basis,audience:r.imps||0,cpm:0,displayCPM:0};
   });
  }).then(list=>{
   if(!a.signal.aborted){setRemote(list);load(false)}
  },()=>{if(!a.signal.aborted){fail(true);load(false)}});
  return ()=>a.abort();
 },[source,scope,market.id,group,attempt,manual,local]);
 function choose(v:string){
  overrideDays(undefined);
  pickProgram(v);
  if(!v){set(blank);return}
  const {label,from,through,station,show,priorRate,priorAudience,displayCPM,period,basis,...item}=options[Number(v)];
  const next={...blank,...item};
  if(digital&&year===2027&&market.id.startsWith('epic3-')){
   if(/\byoutube\s*tv\b/i.test(next.placement)&&/jellyfish/i.test(next.vendor))
    Object.assign(next,{cpm:55,net:true,terms:'$55 net CPM'});
   if(/\bpodcasts?\b/i.test(next.placement)&&/iheart/i.test(next.vendor))
    Object.assign(next,{cpm:12,net:false,terms:'$12 gross CPM'});
  }
  if(from&&from>next.start)next.start=from;
  if(through&&through<next.end)next.end=through;
  set(next);
 }
 const selected=program?options[Number(program)]:null;
 const outside=!!(selected?.from&&p.start<selected.from||selected?.through&&p.end>selected.through);
 const valid=(manual||!!selected)&&!outside&&!!p.days.trim()&&placementValid(p);
 const line=valid?newLine('preview',p):null;
 const input=(name:string,key:'vendor'|'placement'|'format'|'start'|'end',type='text')=>
  <label>{name}<input type={type} value={p[key]} maxLength={500} onChange={e=>set({...draft,[key]:e.target.value})}/></label>;
 function amount(name:string,key:'rate'|'amount'|'cpm'|'audience'){
  const scale=key==='amount'||key==='rate'?100:1;
  return <label>{name}<input key={source+program+key} type="number" min={key==='rate'||key==='amount'?0.01:0} step={key==='audience'?1:0.01}
   defaultValue={p[key]?p[key]/scale:''} onChange={e=>set({...draft,[key]:scale===100?Math.round(+e.target.value*scale):+e.target.value})}/></label>
 }
 return <dialog ref={dialog} className={'wb-dialog'+(!manual&&!selected?' wb-browse':'')} onCancel={close} aria-label={'Add '+group+' placement'}>
 <form onKeyDown={e=>{if(!manual&&!selected&&e.key==="Enter"&&e.target instanceof HTMLInputElement)e.preventDefault()}} onSubmit={e=>{e.preventDefault();if(valid)add(p)}}>
 <small>{market.title} · {money(left)} remaining</small><h2>Add {group} placement</h2>
 {group==='Radio'&&market.id.startsWith('epic3-')&&<p>Use one continuous window of at least two hours per radio placement.
 {p.placement&&!continuousWindow(p.placement)&&<strong> Verify the daypart before adding. Short or split windows require a buyer exception.</strong>}</p>}
 {selected?<><button type="button" onClick={()=>choose('')}>Back to results</button><p><b>{p.vendor} · {p.placement}</b></p></>:<div className="pick-tabs">
 {[...(!digital?['Station quotes']:[]),...(rows.some(l=>digital||l.simple)?['Worksheet']:[]),'Prior orders','Manual'].map(s=><button key={s} type="button" aria-pressed={source===s} onClick={()=>{if(source===s)return;overrideDays(undefined);select(s);setRemote([]);pickProgram('');set(blank);fail(false);load(false)}}>{s}</button>)}
 </div>}
 {!manual&&(!local||(!digital&&market.id.startsWith('epic3-')))&&(loading?<p role="status">Loading market research…</p>:error?<p role="alert">Couldn’t load this source. <button type="button" onClick={()=>retry(attempt+1)}>Retry</button></p>:!options.length?<p>No matching placements in this source.</p>:null)}
 {manual?<>{input('Vendor','vendor')}{input('Program / placement','placement')}</>:options.length>0&&<div hidden={!!selected}><PlacementPicker key={source} history={history} year={year} options={options} digital={digital} prior={source==='Prior orders'} choose={choose}/></div>}
 {(manual||selected)&&<>
 <p>{p.terms}</p>
 <div className="wb-fields">
 {input('Flight start','start','date')}{input('Flight end','end','date')}
 <div><label>Run days<input value={p.days} maxLength={500} onChange={e=>overrideDays(e.target.value)}/></label>
 {customDays!==undefined&&<button type="button" onClick={()=>overrideDays(undefined)}>Use flight dates</button>}
 {!autoDays&&customDays===undefined&&draft.days&&p.start&&p.end&&p.start<=p.end&&<small className="warn">No scheduled days in this flight.</small>}</div>
 {digital?<><label>Pricing basis<select value={p.net?'net':'gross'} onChange={e=>set({...draft,net:e.target.value==='net'})}><option value="gross">Gross</option><option value="net">Net + 15% fee</option></select></label>
 {amount('Order total incl. fees ($)','amount')}{amount('CPM ($) · optional','cpm')}{input('Format','format')}</>:<>
 {amount('Rate per spot ($)','rate')}{amount('Impressions per spot · optional','audience')}
 <label>Spots by week<input value={p.weeks} placeholder="e.g. 4 3 4 3 4 3 4" onChange={e=>set({...draft,weeks:e.target.value.replace(/[,+/ ]+/g,' ').trimStart()})} onBlur={()=>set({...draft,weeks:p.weeks.trim()})}/></label>
 </>}
 </div>
 {outside||p.end<p.start?<p className="warn">Choose dates within the quote period.</p>:!digital&&<p>Enter one count per week, including zeros. Use only weeks inside the flight.</p>}
 {line&&<p className="wb-preview">{digital?'':line.spots+' spots · '}{money(line.amount)} total · {line.imps?.toLocaleString('en-US')??'Pending'} impressions<br/><b className={line.amount>left?'warn':''}>{line.amount>left?money(line.amount-left)+' over budget':money(left-line.amount)+' remaining'}</b></p>}
 </>}
 <footer><button type="button" onClick={close}>Cancel</button>{(manual||selected)&&<button className="primary" disabled={!valid}>Add placement</button>}</footer>
 </form></dialog>
}

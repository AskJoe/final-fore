import {useState,useMemo,useRef,useEffect} from 'react';
import {describe,matches,compare,type Filters,type Field,type PickRow,type Filter} from './picker';
import {priorMetrics,type HistoryData} from './picker-history';
import {money} from './model';

function display(key:Field,value:string|number){
 if(!value||value==='Unknown')return 'Unknown';
 if(key==='Rate'||key==='CPM')return money(Math.round(Number(value)*100));
 return key==='Audience'?Number(value).toLocaleString('en-US'):value;
}

export default function PlacementPicker({options,digital,choose,prior,history,year}:{
 history?:HistoryData|null;year:number;
 options:PickRow[];digital:boolean;choose:(id:string)=>void;prior:boolean
}){
 const paired=!digital&&!prior;
 const [onlyMatched,setOnlyMatched]=useState(false);
 const all=useMemo(()=>options.map((row,i)=>({item:describe(row),i,old:paired&&history?priorMetrics(row,history):undefined})),[options,history,paired]);
 const matched=all.filter(r=>r.old);
 const items=onlyMatched?matched:all;
 const metric=(k:Field)=>k==='Rate'||k==='Audience'||k==='CPM';

 const fields:Field[]=digital?['Show','Vendor','Basis','Format','Days','CPM']:['Station','Show','Vendor','Days','Format','Period','Basis','Rate','Audience','CPM'];
 const columns=fields.filter(k=>k==='Show'||(paired&&metric(k))||all.some(r=>r.item[k]));
 const name=(key:Field)=>key==='Show'&&digital?'Placement':key==='Audience'?'Imps/spot':key==='Rate'?'Rate/spot':key;
 const [filters,setFilters]=useState<Filters>({});
 const [field,pick]=useState<Field>(digital?'Vendor':'Station');
 const [query,search]=useState(''),[needle,find]=useState('');
 const [sort,order]=useState<Field>('CPM'),[desc,reverse]=useState(false);
 const [open,toggle]=useState(false);
 const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!open)return;
  function dismiss(event:MouseEvent){
   const container=box.current;
   if(!container||event.composedPath().includes(container))return;
   event.preventDefault();
   event.stopPropagation();
   toggle(false);
   container.querySelector('button')?.focus({preventScroll:true});
  }
  document.addEventListener('click',dismiss,true);
  return ()=>document.removeEventListener('click',dismiss,true);
 },[open]);
 const hits=items.filter(r=>matches(r.item,filters,query)).sort((a,b)=>compare(a.item,b.item,sort,desc));
 const counts=new Map<string,number>();
 for(const {item} of items){
  const value=String(item[field]||'Unknown');
  counts.set(value,(counts.get(value)||0)+Number(matches(item,filters,query,field)));
 }
 const numeric=['CPM','Rate','Audience'].includes(field);
 const values=[...counts.keys()].filter(v=>String(display(field,v)).toLowerCase().includes(needle.toLowerCase())).sort((a,b)=>numeric&&a!=='Unknown'&&b!=='Unknown'?Number(a)-Number(b):a.localeCompare(b,'en',{numeric:true}));
 const current=filters[field]||{};
 const selected=current.values||[];
 function change(key:Field,f:Filter){
  const next={...filters};
  if(f.min||f.max||f.values?.length)next[key]=f;
  else delete next[key];
  setFilters(next);
 }
 const active=Object.keys(filters) as Field[];
 const template=columns.map(k=>paired&&metric(k)?'minmax(146px,1.8fr)':k==='Show'?'minmax(175px,2.5fr)':k==='Period'?'minmax(108px,1.2fr)':k==='Vendor'?'minmax(92px,1.3fr)':'minmax(76px,1fr)').join(' ');
 const grid={gridTemplateColumns:template,minWidth:columns.reduce((n,k)=>n+(paired&&metric(k)?146:k==="Show"?175:k==="Period"?108:k==="Vendor"?92:76),0)};
 return <div className="pick">
 <div className="pick-tools">
 <div ref={box} onKeyDown={e=>{if(open&&e.key==='Escape'){e.preventDefault();toggle(false)}}}>
 <button type="button" aria-expanded={open} onClick={()=>toggle(!open)}>Filters{active.length?' ('+active.length+')':''}</button>
 {open&&<div className="pick-panel">
 <div>{columns.map(k=><button type="button" key={k} aria-pressed={field===k} onClick={()=>{pick(k);find('')}}>{name(k)} {filters[k]?'•':''}</button>)}</div>
 <div>
 {numeric&&<div className="pick-tools">{(['min','max'] as const).map(bound=><input key={bound} type="number" step="any" placeholder={bound==='min'?'Min':'Max'} aria-label={field+' '+bound} value={current[bound]||''} onChange={e=>change(field,{...current,[bound]:e.target.value})}/>)}</div>}
 {!numeric&&<input type="search" placeholder={'Find '+name(field).toLowerCase()} value={needle} onChange={e=>find(e.target.value)}/>}
 <div className="pick-values">{values.map(v=><label key={v}><input type="checkbox" checked={selected.includes(v)} onChange={e=>change(field,{...current,values:e.target.checked?[...selected,v]:selected.filter(s=>s!==v)})}/>{display(field,v)}<small>{counts.get(v)}</small></label>)}{!values.length&&'No matches'}</div>
 <div className="pick-tools"><button type="button" onClick={()=>change(field,{})}>Clear {name(field)}</button><button className="primary" type="button" onClick={()=>toggle(false)}>Done</button></div>
 </div></div>}
 </div>
 <input type="search" placeholder={digital?'Search placements or vendors':'Search station, show or vendor'} aria-label="Search placements" value={query} onChange={e=>search(e.target.value)}/>
  {paired&&(history?<button type="button" aria-pressed={onlyMatched} disabled={!matched.length} onClick={()=>setOnlyMatched(!onlyMatched)}>Matched only ({matched.length})</button>:<small>{history===null?'History unavailable':'Loading history…'}</small>)}
 <small role="status">{hits.length} of {all.length}</small>
 {(active.length>0||query||onlyMatched)&&<button type="button" onClick={()=>{setOnlyMatched(false);setFilters({});search('');find('')}}>Clear all</button>}
 </div>
 {active.length>0&&<div className="pick-chips">{active.map(k=>{
  const f=filters[k]!,vs=f.values||[];
  return <button key={k} type="button" onClick={()=>change(k,{})}>{name(k)} {f.min&&'≥ '+display(k,f.min)} {f.max&&'≤ '+display(k,f.max)} {vs.slice(0,2).map(v=>display(k,v)).join(', ')}{vs.length>2?' +'+(vs.length-2):''} ×</button>
 })}</div>}
 <div className="pick-list">
 <div className="pick-head" style={grid}>{columns.map(k=><button key={k} type="button" onClick={()=>{order(k);reverse(k===sort?!desc:false)}}>{name(k)}{sort===k?(desc?' ↓':' ↑'):''}{paired&&metric(k)&&<span className="pick-pair"><small>{year-1}</small><b>{year}</b></span>}</button>)}</div>
 {hits.map(({item,i,old})=><button type="button" className="pick-line" key={i} style={grid} onClick={()=>choose(String(i))}>{columns.map(k=>metric(k)&&paired?<span key={k} className="pick-pair"><small>{old?display(k,old[k]):'–'}</small><b className={k==='CPM'&&old&&item.CPM?(item.CPM>old.CPM?'higher':item.CPM<old.CPM?'lower':''):''}>{display(k,item[k])}</b></span>:<span key={k}>{display(k,item[k])}</span>)}</button>)}
 {!hits.length&&<p>No matching placements. Try clearing a filter.</p>}
 </div>
 <small>{paired?'Rates and impressions are per spot. Filters and sorting use '+year+'. A dash means no verified '+(year-1)+' comparison. ':''}{prior?'Historical only. Enter current pricing after selecting a row.':'Select a row to review the schedule and cost.'}</small>
 </div>
}

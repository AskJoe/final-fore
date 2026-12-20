import {useEffect,useRef,useState,type KeyboardEvent} from 'react';
import {frankieHref,negotiationHref} from '@/lib/order-assistant/campaign-scope';
import type {Market} from './model';

type MarketTab=Pick<Market,'id'|'title'|'region'>;
type Option={id:string;label:string;detail?:string};
const regionOrder=['South','Mid','North'];
const regionName=(region:string)=>region||'Unassigned';

function MarketFilter({label,options,selected,onChange,searchable=false}:{
 label:string;options:Option[];selected:string[];onChange:(value:string[])=>void;searchable?:boolean;
}){
 const dropdown=useRef<HTMLDetailsElement>(null);
 const [query,setQuery]=useState('');
 const search=query.trim().toLowerCase();
 const visible=options.filter(option=>!search||[option.label,option.detail].some(text=>text?.toLowerCase().includes(search)));

 useEffect(()=>{
  function closeOutside(event:MouseEvent){
   const element=dropdown.current;
   if(!element?.open||event.composedPath().includes(element))return;
   event.preventDefault();
   event.stopPropagation();
   element.open=false;
   element.querySelector('summary')?.focus({preventScroll:true});
  }
  document.addEventListener('click',closeOutside,true);
  return ()=>document.removeEventListener('click',closeOutside,true);
 },[]);

 return <details className="wb-filter" name="workbook-market-filters" ref={dropdown}
  onToggle={event=>{if(!event.currentTarget.open)setQuery('')}}
  onKeyDown={event=>{
   if(event.key!=='Escape'||!event.currentTarget.open)return;
   event.preventDefault();
   event.currentTarget.open=false;
   event.currentTarget.querySelector('summary')?.focus();
  }}>
  <summary>{label}{selected.length>0&&<span className="wb-filter-count">{selected.length}</span>}</summary>
  <div className="wb-filter-menu">
   {searchable&&<input type="search" aria-label="Find markets in filter" placeholder="Find a market" value={query}
    onChange={event=>setQuery(event.currentTarget.value)}/>}
   <div className="wb-filter-options" role="group" aria-label={'Include '+label.toLowerCase()}>
    {visible.map(option=><label key={option.id}>
     <input type="checkbox" checked={selected.includes(option.id)} onChange={event=>onChange(event.currentTarget.checked
      ? [...selected,option.id]:selected.filter(id=>id!==option.id))}/>
     <span>{option.label}</span>{option.detail&&<small>{option.detail}</small>}
    </label>)}
    {!visible.length&&<p>No matching markets</p>}
   </div>
   {selected.length>0&&<button type="button" className="wb-filter-reset" onClick={()=>onChange([])}>Show all {label.toLowerCase()}</button>}
  </div>
 </details>;
}

export default function MarketNavigation({campaign,markets,active,onChoose}:{
 campaign:string;markets:MarketTab[];active:string;onChoose:(marketId:string)=>void;
}){
 const [regions,setRegions]=useState<string[]>([]);
 const [marketIds,setMarketIds]=useState<string[]>([]);
 const [focused,setFocused]=useState<string>();
 const tabs=useRef<HTMLDivElement>(null);
 const regionsPresent=new Set(markets.map(m=>regionName(m.region)));
 const groups=[...new Set([...regionOrder,...regionsPresent])].filter(region=>regionsPresent.has(region));
 const ordered=groups.flatMap(region=>markets.filter(m=>regionName(m.region)===region)
  .sort((a,b)=>a.title.localeCompare(b.title)));
 const visible=ordered.filter(m=>(!regions.length||regions.includes(regionName(m.region)))&&
  (!marketIds.length||marketIds.includes(m.id)));
 const tabStop=visible.find(m=>m.id===focused)??visible.find(m=>m.id===active)??visible[0];

 function navigate(event:KeyboardEvent<HTMLButtonElement>,index:number){
  const last=visible.length-1;
  const target=event.key==='ArrowDown'?(index+1)%visible.length:
   event.key==='ArrowUp'?(index+last)%visible.length:
   event.key==='Home'?0:event.key==='End'?last:-1;
  if(target<0)return;
  event.preventDefault();
  tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[target]?.focus();
 }

 return <div className="wb-market-navigation">
  <div className="wb-filters" role="group" aria-label="Filter market tabs">
   <MarketFilter label="Regions" options={groups.map(region=>({id:region,label:region}))} selected={regions} onChange={setRegions}/>
   <MarketFilter label="Markets" options={ordered.map(m=>({id:m.id,label:m.title,detail:regionName(m.region)}))}
    selected={marketIds} onChange={setMarketIds} searchable/>
  </div>
  {regions.map(region=><div className="wb-market-actions" key={region}>
   <a href={negotiationHref({campaignId:campaign,region})}>{region} negotiations</a>
   <a href={frankieHref({campaignId:campaign,region})} target="_blank" rel="noreferrer">Ask Frankie about {region}</a>
  </div>)}
  {visible.length>0?<div className="wb-market-tabs" role="tablist" aria-label="Campaign markets" aria-orientation="vertical" ref={tabs}
   onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(undefined)}}>
   {visible.map((market,index)=><button type="button" key={market.id} role="tab" aria-selected={active===market.id}
    aria-controls="workbook-order" tabIndex={tabStop?.id===market.id?0:-1} data-region={market.region}
    title={regionName(market.region)} onFocus={()=>setFocused(market.id)} onKeyDown={event=>navigate(event,index)}
    onClick={()=>onChoose(market.id)}>{market.title}</button>)}
  </div>:<div className="wb-no-markets"><span role="status">No markets match these filters.</span>
   <button type="button" className="wb-filter-reset" onClick={()=>{setRegions([]);setMarketIds([])}}>Clear filters</button></div>}
 </div>;
}

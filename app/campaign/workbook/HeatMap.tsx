'use client';

import {useEffect,useRef,useState,type ReactNode} from 'react';
import type {Edit,Market} from './model';
import type {HeatMapDataset} from './view/dataset';
import type {BroadcastChange} from '@/lib/orders/spot-assignments';
import {mountHeatMap} from './view/inline.generated.mjs';

class OrderRevisionChanged extends Error {}

export default function HeatMap({campaign,market,initialOrder,onSave,onEditing,onSelectionTotal,onSaveBroadcast,onRegionalSave,menu,costs,orderLink,actions,proposedTab,mode='normal'}:{
 campaign:string;market:Market;initialOrder?:HeatMapDataset;onSave:(id:string,edit:Edit)=>Promise<string|null>;onEditing:(editing:boolean)=>void;
 onSelectionTotal:(amount:number,unpriced:boolean)=>void;menu:ReactNode;costs:ReactNode;orderLink:ReactNode;actions:ReactNode;proposedTab?:ReactNode;
 onRegionalSave:(id:string,revision:number,change:BroadcastChange)=>Promise<string|null>;
 onSaveBroadcast:(change:BroadcastChange)=>Promise<string|null>;mode?:'normal'|'current'|'research';
}){
 const regional=useRef({active:false,group:'market',drafts:new Map<string,{rate:string;note:string}>()});
 const rateDrafts=useRef(new Map<string,{rate:string;note:string}>());
 const host=useRef<HTMLDivElement>(null);
 const [message,setMessage]=useState('Loading saved order…');
 const [error,setError]=useState<'retry'|'revision'|null>(null);
 const [attempt,setAttempt]=useState(0);
 const [showCosts,setShowCosts]=useState(false);

 useEffect(()=>{
  if(!host.current)return;
  const root=host.current.shadowRoot??host.current.attachShadow({mode:'open'});
  const menuSlot=document.createElement('slot');
  menuSlot.name='workbook-menu';
  root.replaceChildren(menuSlot);
  const request=new AbortController();
  let unmount:(()=>void)|undefined;
  const params=new URLSearchParams({campaign,market:market.id,order:market.order,revision:String(market.revision)});
  const current=(dataset:HeatMapDataset|undefined)=>dataset?.orderId===market.order&&
   dataset.marketId===market.id&&dataset.krista.revision===market.revision;

  async function read<T>(part:string,record?:string):Promise<T>{
   const url=new URLSearchParams(params);
   url.set('part',part);
   if(record)url.set('record',record);
   const response=await fetch('/campaign/workbook/view?'+url,{signal:request.signal});
   if(response.status===409)throw new OrderRevisionChanged();
   if(!response.ok)throw new Error(response.status===401?'Sign in to view this order.':'The market data is unavailable.');
   return response.json();
  }
  const revisionChanged=()=>{
   setError('revision');
   setMessage('This order changed. Reload the workbook to see the latest revision.');
  };
  const loadResearch=async(record?:string)=>{
   try{
    const research=await read<HeatMapDataset['research']&{revision:number}>('research',record);
    if(research.revision!==market.revision)throw new OrderRevisionChanged();
    return research;
   }catch(cause){
    if(!request.signal.aborted&&cause instanceof OrderRevisionChanged)revisionChanged();
    throw cause;
   }
  };
  async function load(){
   let savedVisible=false;
   setError(null);
   setMessage(mode==='research'?'Loading market offers…':'Loading saved order…');
   const offersRead=read<HeatMapDataset>('offers');
   offersRead.catch(()=>{});
   try{
    const saved=current(initialOrder)?initialOrder!:await read<HeatMapDataset>('order');
    if(request.signal.aborted)return;
    if(!current(saved))throw new OrderRevisionChanged();
    const researchOnly=mode==='research';
    const editor={
     lines:researchOnly?[]:market.lines,
     save:researchOnly?async()=> 'Edit placements in the proposed order.':onSave,
     saveBroadcast:researchOnly?async()=> 'Edit placements in the proposed order.':onSaveBroadcast,
     rateDrafts:rateDrafts.current,
     regional:mode==='normal'?{
      state:regional.current,
      index:()=>read('rate-index'),
      load:async(id:string,order:string,revision:number,browser:boolean)=>{
       const query=new URLSearchParams({campaign,market:id,order,revision:String(revision),part:'rates',browser:browser?'1':'0'});
       const response=await fetch('/campaign/workbook/view?'+query,{signal:request.signal});
       if(!response.ok)throw new Error('Could not load market rates.');
       return response.json();
      },
      save:onRegionalSave,
     }:undefined,
     onEditing:(editing:boolean)=>onEditing(editing||rateDrafts.current.size>0||regional.current.drafts.size>0),onSelectionTotal,loadResearch,
     orderOnly:mode==='current',researchOnly,
    };
    unmount=mountHeatMap(root,saved,{...editor,savedOnly:true});
    savedVisible=true;
    setShowCosts(true);
    setMessage(researchOnly?'Loading market offers…':mode==='current'?'Opening order editing tools…':'Loading heat map…');
    const offers=await offersRead;
    if(request.signal.aborted)return;
    if(!current(offers))throw new OrderRevisionChanged();
    unmount();
    try{
     unmount=mountHeatMap(root,offers,editor);
    }catch(cause){
     unmount=mountHeatMap(root,saved,{...editor,savedOnly:true});
     throw cause;
    }
    setMessage('');
   }catch(cause){
    if(request.signal.aborted)return;
    if(cause instanceof OrderRevisionChanged){revisionChanged();return}
    setError('retry');
    setMessage(mode==='research'?'Unable to load market offers.':savedVisible
     ? mode==='current'?'Editing tools are unavailable. The saved order is shown.':'The heat map is unavailable. The saved order is still shown.'
     : 'Unable to load the saved order.');
   }
  }
  void load();

  return ()=>{
   request.abort();
   unmount?.();
   root.replaceChildren();
  };
 },[attempt,campaign,initialOrder,market,mode,onSave,onSaveBroadcast,onRegionalSave,onEditing,onSelectionTotal]);

 return <>{message&&<p role="status">{message}{error&&<> <button type="button" onClick={()=>{
  if(error==='revision')window.location.reload();
  else setAttempt(n=>n+1);
 }}>{error==='revision'?'Reload workbook':'Retry'}</button></>}</p>}<div className="wb-inline-heat-map" ref={host}>{menu}{actions}{proposedTab}{showCosts&&<>{costs}{orderLink}</>}</div></>;
}

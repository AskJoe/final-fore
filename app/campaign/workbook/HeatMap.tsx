'use client';

import {useEffect,useRef,useState} from 'react';
import type {Edit,Market} from './model';
import {mountHeatMap} from './view/inline.generated.mjs';

export default function HeatMap({campaign,market,onSave,onEditing,onSelectionTotal}:{
 campaign:string;market:Market;onSave:(id:string,edit:Edit)=>Promise<string|null>;onEditing:(editing:boolean)=>void;
 onSelectionTotal:(amount:number,unpriced:boolean)=>void;
}){
 const host=useRef<HTMLDivElement>(null);
 const [message,setMessage]=useState('Loading market heat map…');

 useEffect(()=>{
  if(!host.current)return;
  const root=host.current.shadowRoot??host.current.attachShadow({mode:'open'});
  const request=new AbortController();
  let unmount:(()=>void)|undefined;
  const params=new URLSearchParams({campaign,market:market.id,revision:String(market.revision)});

  async function load(){
   try{
    const response=await fetch('/campaign/workbook/view?'+params,{signal:request.signal});
    if(request.signal.aborted)return;
    if(!response.ok){
     setMessage(response.status===401?'Sign in to view this order.':'Unable to load the market heat map.');
     return;
    }
    const dataset=await response.json();
    if(request.signal.aborted)return;
    unmount=mountHeatMap(root,dataset,{lines:market.lines,save:onSave,onEditing,onSelectionTotal});
    setMessage('');
   }catch{
    if(!request.signal.aborted)setMessage('Unable to load the market heat map.');
   }
  }
  void load();

  return ()=>{
   request.abort();
   unmount?.();
   root.replaceChildren();
  };
 },[campaign,market,onSave,onEditing,onSelectionTotal]);

 return <>{message&&<p role="status">{message}</p>}<div className="wb-inline-heat-map" ref={host}/></>;
}

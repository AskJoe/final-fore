import type {MouseEventHandler} from 'react';
import {frankieHref} from '@/lib/order-assistant/campaign-scope';
import '../../epic3/web/campaign-shell.css';

export default function CampaignHeader({title,scope,current,guard,onCalendar,local=false,hideTitle=false,currentMarket}:{
 title:string;scope:URLSearchParams;current:'orders'|'calendar'|'checklist';currentMarket?:string;
 guard?:MouseEventHandler<HTMLAnchorElement>;onCalendar?:()=>void;local?:boolean;hideTitle?:boolean;
}){
 const id=scope.get('campaignId');
 const plan=new URLSearchParams({plan:'1',workflow:'broadcast'});
 if(id)plan.set('id',id);
 const orders=new URLSearchParams(scope);
 orders.set('workbook','1');
 return <header className="campaign-shell">
  <div><small><a href="/campaigns" onClick={guard}>All campaigns</a>{local?' / Local draft':''}</small>{!hideTitle&&<h1>{title||'Campaign'}</h1>}</div>
  <nav aria-label="Campaign views">
   <a href={'/campaign.html?'+plan} onClick={guard}>Campaign plan</a>
   <a href={'/campaign/orders?'+orders} aria-current={current==='orders'?'page':undefined} onClick={guard}>Market orders</a>
   {current==='calendar'?<button type="button" aria-current="page" onClick={onCalendar}>Calendar</button>:
    <a href={'/campaign/calendar?'+scope} onClick={guard}>Calendar</a>}
   {id&&!currentMarket&&<a href={frankieHref({campaignId:id})} target="_blank" rel="noreferrer">Ask Frankie</a>}
   {id&&<a href={'/campaign/checklist?'+scope} aria-current={current==='checklist'?'page':undefined} onClick={guard}>Checklist</a>}
  </nav>
 </header>
}

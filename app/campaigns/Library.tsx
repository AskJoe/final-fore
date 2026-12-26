'use client';
import {useRef,useState} from 'react';
import {empty,prepare,type Setup} from './setup';

type Client={id:string;name:string;brand:string;markets:string[]};
type Flight={start:string;end:string;budget:number|null;name:string};
export type Campaign=Flight&{workbook?:boolean;id:string;clientId:string;client:string;brand:string;year:number;updated:string;count:number;legacy:boolean;archive:(Flight&{channels:{name:string;value:number}[]})[]};
const dollars=(n:number|null)=>n===null?'Not set':(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const date=(d:string)=>d?new Date(d.slice(0,10)+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'';
const flight=(c:Pick<Flight,'start'|'end'>)=>c.start&&c.end?date(c.start)+' – '+date(c.end):c.start?'From '+date(c.start):c.end?'Until '+date(c.end):'Not set';
const version=(c:Campaign)=>'Digital archive · '+date(c.updated)+' · '+c.id.slice(-6);
const plan=(id:string)=>'/campaign.html?'+new URLSearchParams({workflow:'broadcast',plan:'1',id});
function SetupForm({clients,cancel}:{clients:Client[];cancel:()=>void}){
 const [values,set]=useState<Setup>(empty),[review,show]=useState<ReturnType<typeof prepare>>();
 const [error,fail]=useState(''),[busy,lock]=useState(false);
 const saving=useRef(false);
 const client=clients.find(c=>c.id===values.clientId);
 function field(k:keyof Setup){
  return {value:values[k],onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>{set({...values,[k]:e.target.value});fail('')}};
 }
 async function save(){
  if(!review||saving.current)return;
  saving.current=true;lock(true);fail('');
  try{
   const r=await fetch('/api/campaign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(review)});
   const result=await r.json();
   if(!r.ok||!result.details?.id)throw Error(result.error||'Unable to create campaign.');
   location.assign(plan(result.details.id));
  }catch(e){fail(e instanceof Error?e.message:'Unable to create campaign.');saving.current=false;lock(false)}
 }
 return <section className="cl-setup">
 <a href="/campaigns" onClick={e=>{e.preventDefault();if(!busy)cancel()}}>All campaigns</a>
 <h1>{review?'Review campaign':'New campaign'}</h1>
 <p>{review?'Check the details before creating the draft.':'Start with a name, client and year. You can add the budget and flight dates later.'}</p>
 {!review?<form id="campaign-setup" onSubmit={e=>{e.preventDefault();try{show(prepare(values));fail('')}catch(e){fail((e as Error).message)}}}>
 <label className="cl-wide">Campaign name<input required autoFocus maxLength={120} {...field('name')}/></label>
 <label>Client<select required {...field('clientId')}><option value="">Choose a client</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}{c.brand&&c.brand!==c.name?' · '+c.brand:''}</option>)}</select></label>
 <label>Campaign year<input required type="number" min="2020" max="2100" {...field('year')}/></label>
 <label className="cl-wide">Campaign budget ($) · optional<input inputMode="decimal" placeholder="Not set" {...field('budget')}/></label>
 <label>Flight start · optional<input type="date" {...field('start')}/></label>
 <label>Flight end · optional<input type="date" {...field('end')}/></label>
 </form>:<dl>{[['Campaign name',review.name],['Client',client?.name],['Campaign year',review.year],['Budget',dollars(review.budget)],['Flight',flight(review)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
 {client&&<details><summary>{client.markets.length} assigned markets</summary><p>{client.markets.join(', ')||'No markets assigned.'}</p></details>}
 {error&&<p role="alert">{error}</p>}
 <footer><button disabled={busy} onClick={cancel}>Cancel</button>
 {review?<><button disabled={busy} onClick={()=>{show(undefined);fail('')}}>Edit details</button><button disabled={busy} className="cl-primary" onClick={save}>{busy?'Creating…':'Create campaign'}</button></>:<button className="cl-primary" type="submit" form="campaign-setup">Review campaign</button>}</footer>
 </section>
}

export default function Library({campaigns,clients,create}:{campaigns:Campaign[];clients:Client[];create:boolean}){
 const [query,search]=useState(''),[year,choose]=useState(''),[adding,start]=useState(create);
 const [archive,open]=useState<Campaign>();
 const list=campaigns.filter(c=>(!year||String(c.year)===year)&&[c.name,c.client,c.brand,c.year,c.legacy?version(c):'Campaign plan'].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 const current=list.filter(c=>!c.legacy);
 const archives=list.filter(c=>c.legacy);
 function cancel(){start(false);if(create)history.replaceState(null,'','/campaigns')}
 return <main className="cl-library">
 {adding?<SetupForm clients={clients} cancel={cancel}/>:archive?<section>
 <button onClick={()=>open(undefined)}>All campaigns</button><h1>{archive.name}</h1>
 <p>{archive.client} · {archive.year} · {version(archive)} · Read only</p>
 <p>Campaign budget <strong>{dollars(archive.budget)}</strong> · {archive.count} markets</p>
 <div className="cl-table"><table><thead><tr><th>Market</th><th>Flight</th><th>Saved budget override</th><th>Saved channel overrides</th></tr></thead><tbody>
 {archive.archive.map(m=><tr key={m.name}><td>{m.name}</td><td>{flight(m)}</td><td>{dollars(m.budget)}</td><td>{m.channels.length?m.channels.map((ch,i)=><div key={i}>{ch.name} · {dollars(ch.value)}</div>):'None'}</td></tr>)}</tbody></table></div></section>:<>
 <header><div><h1>Campaigns</h1><p>Open a saved plan or start a new campaign.</p></div>
 <button className="cl-primary" onClick={()=>start(true)}>New campaign</button></header>
 <div className="cl-tools"><input type="search" placeholder="Search campaigns or clients" aria-label="Search campaigns or clients" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="Campaign year" value={year} onChange={e=>choose(e.target.value)}><option value="">All years</option>
 {[...new Set(campaigns.map(c=>c.year))].sort((a,b)=>b-a).map(y=><option key={y}>{y}</option>)}</select>
 <span>{current.length} {current.length===1?'campaign':'campaigns'} · {archives.length} {archives.length===1?'digital archive':'digital archives'}</span></div>
 <div className="cl-table"><table><thead><tr><th>Campaign</th><th>Client</th><th>Year</th><th>Flight</th><th>Markets</th><th>Budget</th><th>Last updated</th></tr></thead>
 <tbody>{[...current,...archives].map(c=><tr key={c.id}><td>{c.legacy?<button className="cl-link" onClick={()=>open(c)}>{c.name}</button>:<a href={process.env.NEXT_PUBLIC_CLASSIC_CAMPAIGNS==="1"?(c.workbook?'/campaign/workbook':'/campaign/orders?'+new URLSearchParams({workflow:'broadcast',workbook:'1',clientId:c.clientId,campaignId:c.id,year:String(c.year)})):"/campaign/region?campaignId="+encodeURIComponent(c.id)}>{c.name}</a>}{c.legacy?<small>{version(c)}</small>:<div><a className="cl-orders" href={plan(c.id)}>Campaign plan</a></div>}
 {!c.legacy&&<a className="cl-orders" href={c.workbook?'/campaign/workbook':'/campaign/orders?'+new URLSearchParams({view:'historical',workflow:'broadcast',clientId:c.clientId,campaignId:c.id,year:String(c.year)})}>Historical orders</a>}</td><td>{c.client}{c.brand&&c.brand!==c.client&&<small>{c.brand}</small>}</td><td>{c.year}</td><td>{flight(c)}</td><td>{c.count}</td><td>{dollars(c.budget)}</td><td>{date(c.updated)}</td></tr>)}</tbody></table>
 {!list.length&&<p>{campaigns.length?'No campaigns match these filters.':'No campaigns saved yet.'}</p>}</div>
 </>}
 </main>
}

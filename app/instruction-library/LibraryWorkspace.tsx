'use client';

import {useEffect,useState,type FormEvent} from 'react';
import {emptyClientSettings,emptyInstruction,type ClientSettings,type Instruction,type LibraryCommand,
  type LibraryRecord,type RecordSummary} from '@/lib/instruction-library/model';
import ClientFields from './ClientFields';

type Content=Instruction|ClientSettings;
type Client={id:string;name:string;markets:{id:string;name:string}[]};
type Index={canEdit:boolean;records:RecordSummary[];clients:Client[]};
type Detail={canEdit:boolean;record:LibraryRecord<Content>|null};
const endpoint='/api/instruction-library';

async function request<T>(url:string,options?:RequestInit):Promise<T> {
  const response=await fetch(url,{cache:'no-store',...options});
  const body=await response.json();
  if(!response.ok)throw new Error(body.error??'The library request failed.');
  return body;
}
const href=(id:string,version?:number)=>endpoint+'?'+new URLSearchParams({
  record:id,...(version!==undefined&&{version:String(version)}),
});
const date=(value:string)=>new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));

export default function LibraryWorkspace({initialClient}:{initialClient?:string}) {
  const [index,setIndex]=useState<Index>();
  const [tab,setTab]=useState<'instructions'|'clients'>(initialClient?'clients':'instructions');
  const [selection,setSelection]=useState(initialClient?'client:'+initialClient:'');
  const [newId,setNewId]=useState('');
  const [record,setRecord]=useState<LibraryRecord<Content>|null>(null);
  const [canEdit,setCanEdit]=useState(false);
  const [content,setContent]=useState<Content>();
  const [search,setSearch]=useState('');
  const [dirty,setDirty]=useState(false);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [status,setStatus]=useState('');
  const [preview,setPreview]=useState<{title:string;content:Content}|null>(null);
  const isClient=selection.startsWith('client:');
  const client=index?.clients.find(item=>'client:'+item.id===selection);
  const selectedRecord=index?.records.find(item=>item.id===selection);

  useEffect(()=>{
    const controller=new AbortController();
    request<Index>(endpoint,{signal:controller.signal}).then(result=>{
      if(controller.signal.aborted)return;
      setIndex(result);
      setCanEdit(result.canEdit);
      if(!initialClient){setSelection(result.records[0]?.id??'');setLoading(false);}
      else if(!result.clients.some(item=>item.id===initialClient)){
        setError('This client is unavailable. Choose another client.');
        setSelection('');
        setLoading(false);
      }
    }).catch(problem=>{if(!controller.signal.aborted){setError(problem.message);setLoading(false);}});
    return ()=>controller.abort();
  },[initialClient]);

  useEffect(()=>{
    if(!selection||selection===newId)return;
    const controller=new AbortController();
    request<Detail>(href(selection),{signal:controller.signal}).then(result=>{
      if(controller.signal.aborted)return;
      setRecord(result.record);
      setCanEdit(result.canEdit);
      setContent(result.record?.draft?.content??result.record?.published?.content??(selection.startsWith('client:')?emptyClientSettings:undefined));
      setLoading(false);
    }).catch(problem=>{
      if(!controller.signal.aborted){setError(problem.message);setLoading(false);}
    });
    return ()=>controller.abort();
  },[selection,newId]);

  function choose(id:string,nextTab=tab) {
    if(busy||id===selection&&nextTab===tab)return;
    if(dirty&&!window.confirm('Discard your unsaved edits?'))return;
    setTab(nextTab);
    setSelection(id);
    setNewId('');
    setRecord(null);
    setContent(undefined);
    setLoading(!!id);
    setDirty(false);
    setPreview(null);
    setError('');
    setStatus('');
  }
  function create() {
    if(busy||dirty&&!window.confirm('Discard your unsaved edits?'))return;
    const id='instruction:'+crypto.randomUUID();
    setSelection(id);
    setNewId(id);
    setRecord(null);
    setContent(emptyInstruction);
    setLoading(false);
    setDirty(false);
    setPreview(null);
    setError('');
    setStatus('');
  }

  function update(next:Content) {
    setContent(next);
    setDirty(true);
    setStatus('');
  }

  async function mutate(action:LibraryCommand['action'],fromRevision?:number) {
    if(!canEdit||busy||!content)return;
    if(action!=='save'&&dirty)return;
    if(action==='publish'&&!window.confirm('Publish this saved draft so Frankie can start using it?'))return;
    const target={id:selection,expectedRevision:record?.revision??0};
    const command=action==='save'?{...target,action,content}:action==='restore'?{...target,action,fromRevision}:{...target,action};
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const result=await request<Detail>(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(command)});
      setCanEdit(result.canEdit);
      setRecord(result.record);
      setContent(result.record?.draft?.content??result.record?.published?.content);
      setDirty(false);
      setPreview(null);
      setStatus(action==='publish'?'Published. Frankie will use this version.':action==='restore'?
        'Restored as a draft. Review it before publishing.':'Draft saved.');
      try { setIndex(await request<Index>(endpoint)); }
      catch { setStatus('Your change was saved. Reload to refresh the library list.'); }
    } catch(problem) {
      setError(problem instanceof Error?problem.message:'Could not save this change.');
    } finally { setBusy(false); }
  }
  async function viewVersion(revision:number) {
    if(busy)return;
    setBusy(true);
    setError('');
    try {
      const result=await request<Detail>(href(selection,revision));
      if(!result.record?.selectedVersion)throw new Error('That version is unavailable.');
      setPreview({title:'Version '+revision,content:result.record.selectedVersion.content});
    } catch(problem) { setError(problem instanceof Error?problem.message:'Could not open this version.'); }
    finally { setBusy(false); }
  }

  const visible=index?.records.filter(item=>(item.title+' '+item.type).toLowerCase().includes(search.trim().toLowerCase()))??[];
  const readOnly=!canEdit||busy;
  const screenTitle=isClient?client?.name??'Client settings':content&&'title' in content?content.title||'New instruction record':selectedRecord?.title??'Instructions';

  return <main className="instruction-library">
    <header className="il-header"><div><h1>Frankie instruction library</h1><a href="/clients.html">Client directory</a></div>
      <nav className="il-tabs" aria-label="Library sections">
        <button type="button" aria-pressed={tab==='instructions'} disabled={busy} onClick={()=>choose(index?.records[0]?.id??'','instructions')}>Instructions</button>
        <button type="button" aria-pressed={tab==='clients'} disabled={busy} onClick={()=>choose(index?.clients[0]?'client:'+index.clients[0].id:'','clients')}>Client settings</button>
      </nav>
    </header>
    {error&&<p className="il-error" role="alert">{error} {dirty&&'Your edits are still in the form.'}</p>}
    {status&&<p className="il-status" role="status">{status}</p>}
    {index&&!canEdit&&<p className="il-access">View only. Library editors can save and publish changes.</p>}
    <div className="il-columns">
      <aside className="il-panel">
        {tab==='instructions'?<>
          <div className="il-heading"><h2>Instruction records</h2>{canEdit&&<button className="il-secondary" type="button" disabled={busy} onClick={create}>New record</button>}</div>
          <label>Find an instruction<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
          <div className="il-list">{visible.map(item=><button key={item.id} type="button" disabled={busy}
            aria-current={item.id===selection?'true':undefined} onClick={()=>choose(item.id)}>
            <strong>{item.title}</strong><small>{item.type==='skill'?'Skill':'Connector instruction'} · {item.draft?'Draft':item.retired?'Retired':'Published'}</small>
          </button>)}</div>
          {index&&!visible.length&&<p>{search?'No instructions match your search.':'No instruction records are available.'}</p>}
        </>:<>
          <h2>Clients</h2>
          <div className="il-list">{index?.clients.map(item=><button key={item.id} type="button" disabled={busy}
            aria-current={'client:'+item.id===selection?'true':undefined} onClick={()=>choose('client:'+item.id)}>{item.name}</button>)}</div>
          {index?.clients.length===0&&<p>No clients are available.</p>}
        </>}
      </aside>
      <section className="il-panel" aria-label={screenTitle}>
        <div className="il-heading"><h2>{screenTitle}</h2>
          {content&&<span className="il-state">{record?.draft?'Draft saved':record?.published?'Published':'No published version'}</span>}
        </div>
        {loading?<p role="status">Loading library record…</p>:content?
          <form onSubmit={(event:FormEvent)=>{event.preventDefault();void mutate('save');}}>
            {isClient&&'extraFields' in content?<ClientFields markets={client?.markets??[]} value={content} onChange={update} readOnly={readOnly}/>:
              'title' in content?<><div className="il-fields">
                <label>Title<input required maxLength={120} readOnly={readOnly} value={content.title} onChange={e=>update({...content,title:e.target.value})}/></label>
                <label>Record type<select disabled={readOnly} value={content.type} onChange={e=>update({...content,type:e.target.value as Instruction['type']})}>
                  <option value="skill">Skill</option><option value="connector">Connector instruction</option>
                </select></label>
                </div>
                <label>Instruction text<textarea required maxLength={8000} rows={12} readOnly={readOnly} value={content.body} onChange={e=>update({...content,body:e.target.value})}/></label>
                <label className="il-checkbox"><input type="checkbox" disabled={readOnly} checked={content.retired}
                  onChange={e=>update({...content,retired:e.target.checked})}/> Retire this instruction on publication</label>
              </>:null}
            <div className="il-actions">
              {canEdit&&<>
                <button type="submit" className="il-primary" disabled={!dirty||busy}>Save draft</button>
                <button type="button" className="il-secondary" disabled={!record?.draft||dirty||busy} onClick={()=>void mutate('publish')}>Publish</button>
                <button type="button" className="il-secondary" disabled={busy} onClick={()=>setPreview({title:'Draft preview',content})}>Preview draft</button>
              </>}
              {record?.published&&<button type="button" className="il-secondary" disabled={busy}
                onClick={()=>setPreview({title:'Published version '+record.published!.revision,content:record.published!.content})}>View published version</button>}
            </div>
          </form>:<p>Choose a {tab==='clients'?'client':'record'} to open it.</p>}
        {preview&&<section className="il-preview il-panel" aria-label={preview.title}>
          <div className="il-heading"><h3>{preview.title}</h3><button type="button" className="il-link" onClick={()=>setPreview(null)}>Close preview</button></div>
          {'title' in preview.content?<><strong>{preview.content.title}</strong><p className="il-instruction-text">{preview.content.body}</p></>:
            <ClientFields markets={client?.markets??[]} value={preview.content} onChange={()=>{}} readOnly/>}
        </section>}
        {!!record?.history.length&&<details className="il-history">
          <summary>Version history</summary>
          <ul>{record.history.map(item=><li key={item.revision}>
            <span>Version {item.revision} · {item.event==='publish'?'Published':item.event==='restore'?'Restored as draft':'Draft saved'} · {date(item.created_at)}</span>
            <button className="il-link" type="button" disabled={busy} onClick={()=>void viewVersion(item.revision)}>View version {item.revision}</button>
            {canEdit&&<button className="il-link" type="button" disabled={busy||dirty}
              onClick={()=>void mutate('restore',item.revision)}>Restore as draft</button>}
          </li>)}</ul>
        </details>}
      </section>
    </div>
  </main>;
}

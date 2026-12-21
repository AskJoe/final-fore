'use client';

import {useRef,useState} from 'react';
import type {WorkingOrderReference} from '@/lib/order-assistant/working-order-store';
import {updateRationaleSheet} from './regional-sheet-actions';

export default function RationaleSheetAction({reference,savedAt,onPublished}:{
  reference:WorkingOrderReference;savedAt:string;onPublished?:()=>void;
}) {
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState<Awaited<ReturnType<typeof updateRationaleSheet>>>();
  const pending=useRef(false);
  async function update() {
    if(pending.current) return;
    pending.current=true;
    setBusy(true);
    setResult(undefined);
    try {
      const update=await updateRationaleSheet(reference,savedAt);
      setResult(update);
      if(update.value)onPublished?.();
    }
    catch { setResult({error:'Unable to confirm this Google Sheet update.'}); }
    finally {
      pending.current=false;
      setBusy(false);
    }
  }
  return <div className="wb-rationale-sheet-action">
    <button type="button" onClick={update} disabled={busy}>{busy?'Updating Google Sheet…':'Update Google Sheet'}</button>
    {result?.value&&<p role="status">Market section updated. <a href={result.value.url} target="_blank" rel="noreferrer">Open {result.value.region} Google Sheet</a></p>}
    {result?.error&&<p role="alert">{result.error}</p>}
  </div>;
}

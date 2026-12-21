import type {SupabaseClient} from '@supabase/supabase-js';
import {radioMarket,type Offer} from './radio-market';
import {batchKey} from '../broadcast/workbook';
import {marketIdsFor} from './sources';
import type {Rating} from '../../app/campaign/workbook/spring';

// Caller verifies membership and the market scope before passing the database.
export async function stationBooks(db:SupabaseClient,id:string,stations:string[]|null,offers?:Offer[]){
 const market=radioMarket(id,2027);
 if(stations?.length===0)return [];
 if(!/^epic3-[a-z0-9-]+$/.test(id)||(stations&&(stations.length>100||stations.some(s=>!/^\w{2,8}$/.test(s)))))throw Error('Invalid market or stations');
 const out:Rating[]=[];
 const {data:pub}=await db.from('ff_radio_workbook_publications').select('publication_version').eq('batch_key',batchKey).maybeSingle().throwOnError();
 let indexedMarkets:string[]|undefined;
 if(!stations&&pub){
  const {data:version}=await db.from('ff_radio_versions').select('options').eq('version',pub.publication_version).single().throwOnError();
  const labels:unknown[]=Array.isArray(version.options?.market)?version.options.market:[];
  const matched=labels.filter((label):label is string=>typeof label==='string'&&marketIdsFor(label).length===1&&marketIdsFor(label)[0]===id);
  if(!matched.length)return [];
  indexedMarkets=matched;
 }
 for(const radio of stations?[true,false]:[true]){
  if(radio&&!pub)continue;
  for(let offset=0;;offset+=500){
   const q=db.from(radio?'ff_radio_rows':'ff_tv_rows').select('body').eq('client','EPIC3').eq('body->>sourceMarketId',id);
   if(radio){
    q.eq('version',pub!.publication_version).in('body->cells->>10',offers?['TAPSCAN hourly ranker','TAPSCAN trend','Radio proposal','Katz market proposal','Cumulus schedule']:['TAPSCAN hourly ranker','TAPSCAN trend']);
    if(stations)q.in('body->cells->>0',stations.flatMap(s=>[s,s+'-FM',s+'-AM']));
    if(indexedMarkets)q.in('market',indexedMarkets).in('period',['2026-03','Nielsen Radio Spring 2026','Nielsen Radio Spring 2026 (less than 1 year standard)']);
   }else if(stations)q.eq('batch_key',batchKey).in('body->cells->>13',stations);
   const {data}=await q.order('ordinal').range(offset,offset+499).throwOnError();
   for(const {body} of data){
    const c=body.cells;
    if(radio&&c[10]!=='TAPSCAN hourly ranker'&&c[10]!=='TAPSCAN trend'){
     if(offers&&c[2]?.unit==='USD'&&c[2].value>0&&Number.isFinite(c[2].value))
      offers.push({station:c[0],slot:c[3],rateCents:Math.round(c[2].value*100),flight:c[11]||'',source:c[10],locator:c[2].locator||body.locator});
     continue;
    }
    if(radio){
     const geo=String(c[9]).split(' | ')[0].replace(/ Metro$/i,'').toUpperCase();
     if(market.status==='unverified'||!market.entries.some(e=>e.metro.toUpperCase()===geo))continue;
    }
    if(radio&&c[5]?.unit!=='people')continue;
    const people=radio?c[5].value:c[17]?.unit==='people'?c[17].value:0;
    if(!Number.isFinite(people)||!people)continue;
    out.push({station:String(c[radio?0:13]),period:String(c[radio?4:0]),book:String(c[radio?9:22]),demo:String(c[8]),slot:String(c[radio?3:15]),people,kind:radio?c[10]:'TV',locator:body.locator,...(!radio?{program:String(c[14])}:{})});
   }
   if(data.length<500)break;
  }
 }
 return out;
}

import type {SupabaseClient} from '@supabase/supabase-js';
import {batchKey} from '../broadcast/workbook';
import type {Rating} from '../../app/campaign/workbook/spring';

// Caller verifies membership and the market scope before passing the database.
export async function stationBooks(db:SupabaseClient,id:string,stations:string[]){
 if(!stations.length)return [];
 if(!/^epic3-[a-z0-9-]+$/.test(id)||stations.length>100||stations.some(s=>!/^\w{2,8}$/.test(s)))throw Error('Invalid market or stations');
 const out:Rating[]=[];
 const {data:pub}=await db.from('ff_radio_workbook_publications').select('publication_version').eq('batch_key',batchKey).maybeSingle().throwOnError();
 for(const radio of [true,false]){
  if(radio&&!pub)continue;
  for(let offset=0;;offset+=500){
   const q=db.from(radio?'ff_radio_rows':'ff_tv_rows').select('body').eq('client','EPIC3').eq('body->>sourceMarketId',id);
   if(radio)q.eq('version',pub!.publication_version).eq('body->cells->>10','TAPSCAN hourly ranker').in('body->cells->>0',stations.flatMap(s=>[s,s+'-FM',s+'-AM']));
   else q.eq('batch_key',batchKey).in('body->cells->>13',stations);
   const {data}=await q.order('ordinal').range(offset,offset+499).throwOnError();
   for(const {body} of data){
    const c=body.cells;
    if(radio&&c[5]?.unit!=='people')continue;
    const people=radio?c[5].value:c[17]?.unit==='people'?c[17].value:0;
    if(!Number.isFinite(people)||!people)continue;
    out.push({station:String(c[radio?0:13]),period:String(c[radio?4:0]),book:String(c[radio?9:22]),demo:String(c[8]),slot:String(c[radio?3:15]),people,...(!radio?{program:String(c[14])}:{})});
   }
   if(data.length<500)break;
  }
 }
 return out;
}

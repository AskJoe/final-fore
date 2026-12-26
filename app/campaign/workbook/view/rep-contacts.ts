import type {HeatMapDataset} from './dataset';
import type {OrderLine} from '@/lib/orders/store';
import type {Directory} from '@/lib/domain/directory';
import type {ordersAdmin} from '@/lib/orders/runtime';
import type {ResearchRow} from '@/lib/orders/sources';
import {emailAddress} from '@/lib/research/relay';
import {StorageError} from '@/lib/store';
import {negotiationRows,type RankedSlot,type RegionsOffers} from '../regions-data';

type Recipient=Partial<{repId:string;firmId:string;name:string;firmName:string;to:string}>;
type QuoteFile={id:string;source:string;uploader:string|null;conversation:{recipient:Recipient|null}};
type QuoteRows=Partial<Record<'TV'|'Radio',readonly ResearchRow[]>>;
const fileId=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;

export function attachQuoteRepContacts(offers:RegionsOffers,quotes:QuoteRows,files:QuoteFile[],directory:Directory):RegionsOffers {
 const byFile=new Map(files.map(file=>[file.id,file]));
 const reps=new Map(directory.reps.map(rep=>[rep.id,rep]));
 const negotiationIds=new Set(negotiationRows(offers).map(slot=>slot.id));
 const attach=(slot:RankedSlot)=>{
  if(!negotiationIds.has(slot.id)||!slot.researchRowId)return slot;
  const quote=quotes[slot.medium]?.find(row=>row.id===slot.researchRowId&&row.source?.id===slot.source);
  if(!quote)return slot;
  const file=byFile.get(slot.source);
  const recipient=file?.conversation.recipient;
  const originalEmail=emailAddress(recipient?.to??'');
  const rep=reps.get(recipient?.repId);
  const directoryEmail=rep?.firmId===recipient?.firmId?emailAddress(rep?.email??''):'';
  const fromRecipient=file?.source==='portal'||(file?.source==='email'&&
   [originalEmail,directoryEmail].some(address=>address&&address===emailAddress(file.uploader??'')));
  return {...slot,repContact:{
   firm:recipient?.firmName?.trim()||quote.firm.trim(),
   name:recipient?.name?.trim()||quote.rep.trim(),
   email:fromRecipient?directoryEmail||originalEmail:'',
  }};
 };
 return {...offers,ranked:offers.ranked.map(attach),radioNegotiationReview:offers.radioNegotiationReview?.map(attach),
  renewals:offers.renewals?.map(attach)};
}

export async function readQuoteRepContacts(db:ReturnType<typeof ordersAdmin>,clientId:string,offers:RegionsOffers,
 quotes:QuoteRows,directory:Directory,signal:AbortSignal) {
 const ids=[...new Set(negotiationRows(offers).filter(slot=>slot.researchRowId&&fileId.test(slot.source)).map(slot=>slot.source))];
 return attachQuoteRepContacts(offers,quotes,await quoteFiles(db,clientId,ids,signal),directory);
}

async function quoteFiles(db:ReturnType<typeof ordersAdmin>,clientId:string,ids:string[],signal:AbortSignal){
 if(!ids.length)return [];
 const {data,error}=await db.from('ff_research_files')
  .select('id,source,uploader,conversation:ff_research_conversations!inner(recipient)')
  .in('id',ids).eq('conversation.mode','live').eq('conversation.manifest->>clientId',clientId)
  .abortSignal(signal).returns<QuoteFile[]>();
 if(error)throw new StorageError('Unable to load the representatives for these quotes.');
 return data??[];
}

// Match the placement's actual quote or original worksheet file. A station can
// have several reps, even for different windows of the same program.
export async function regionalRateCards(db:ReturnType<typeof ordersAdmin>,clientId:string,dataset:HeatMapDataset,
 lines:OrderLine[],quotes:QuoteRows,includeBrowser:boolean,signal:AbortSignal){
 const cards=new Map(dataset.cards.map(card=>[card.id,card]));
 const sources=new Map(lines.map(line=>[line.id,line]));
 const research=new Map(Object.values(quotes).flatMap(rows=>(rows??[]).map(row=>[row.id,row] as const)));
 const entries=dataset.cards.flatMap((card,index)=>{
  if(!includeBrowser&&card.negotiation?.target==null&&card.approvedRate==null)return [];
  const lineId=dataset.krista.picks[card.id]?.original.id;
  const line=lineId?sources.get(lineId):undefined;
  const quote=line?cards.get(card.repQuoteId??''):card;
  const row=quote?.researchRowId?research.get(quote.researchRowId):undefined;
  const matched=row?.source?.id===quote?.source?row:undefined;
  const link=line?.workbook?.sourceLink;
  const file=quote?.source??line?.source?.id??(link?.startsWith('/api/research/files/download?')?
   new URLSearchParams(link.split('?')[1]).get('id'):null);
  return [{card,index,lineId,file,rep:matched?.rep.trim(),firm:matched?.firm.trim()||line?.workbook?.vendor?.trim()}];
 });
 const ids=[...new Set(entries.flatMap(({file})=>file&&fileId.test(file)?[file]:[]))];
 const recipients=new Map((await quoteFiles(db,clientId,ids,signal)).map(file=>[file.id,file.conversation.recipient]));
 return entries.map(({card,index,lineId,file,rep,firm})=>{
  const recipient=file?recipients.get(file):null;
  return {...card,index,lineId,rep:recipient?.name?.trim()||rep||'',firm:recipient?.firmName?.trim()||firm||''};
 });
}

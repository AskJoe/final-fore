import {z} from 'zod/v4';
import {check,Conflict} from '@/lib/domain/types';
import {StorageError} from '@/lib/store';
import {marketQuoteLoader} from '@/lib/broadcast/store';
import {broadcastOrderResearch} from '@/lib/orders/sources';
import {readBroadcastSlotIdentities} from '@/lib/orders/broadcast-slot-store';
import {verifiedInputs} from '@/lib/orders/verified-inputs';
import {heatMapDataset} from '@/lib/orders/heat-map-dataset';
import {submissionFields,submissionLabels} from './reviewed-submissions';
import type {OrderRuntime} from '@/lib/orders/runtime';
import {regionsOffers,negotiationLabel,negotiationRows} from '../workbook/regions-data';
import {placementFields,tvSheetAudience,type publishedFields} from './negotiation-fields';
import {rankedCpms,rankedProgram,rankedQuote} from '../workbook/regions-grid';
import {regionalRateCards} from '../workbook/view/rep-contacts';
import {catalogEntries,catalogLine,programSummary} from './placement-catalog';
import {digitalQuotes,placement,type Campaign} from './data';
import {isMidWorkbookDigitalPlanId,supersedesWorkbookYouTubePlan,workbookDigitalPlans} from '@/lib/orders/workbook-digital-plan';
import {checkRangeNote,createRangeInput,rangeKey,rangeOffer,rangeToken,resolveRange,savedRanges} from './range-record';

type Market=Campaign['markets'][number];
type Medium='TV'|'Radio'|'Digital';
const table='ff_campaign_negotiations';
const fields='id,media,quote_key,rate,note,approved_rate,version';
type Decision={id:string;media:Medium;quote_key:string;rate:number|null;note:string;approved_rate:number|null;version:number};
function scope(c:Campaign,m:Market){
 return {campaign_id:c.id,client_id:c.clientId,year:c.year,market_id:m.id};
}
export function marketFor(c:Campaign,id:unknown){
 const market=c.markets.find(m=>m.id===id);
 check(market,'Choose a market in this campaign.');
 return market;
}
export async function decisions(ctx:OrderRuntime,c:Campaign,m:Market){
 const result:Decision[]=[];
 for(let i=0;;i+=500){
  const {data,error}=await ctx.admin.from(table).select(fields).match(scope(c,m)).order('id').range(i,i+499);
  if(error)throw new StorageError('Could not load negotiated prices. Please reload.');
  result.push(...data as Decision[]);
  if(data.length<500)return result;
 }
}

// Source identities, including the quoted period, survive sorting, picking and order removal.
export function quoteKey(media:Medium,source:string,start?:string,end?:string){
 return JSON.stringify([media,source,start||'',end||'']);
}
export function marketInputs(ctx:OrderRuntime,c:Campaign,m:Market,directory:ReturnType<OrderRuntime['share']['directory']>){
 return {directory,saved:decisions(ctx,c,m),entries:catalogEntries(ctx,c,m.id,true),
  paid:verifiedInputs(ctx.admin,{clientId:c.clientId,year:c.year-1,marketId:m.id},'past-broadcast')};
}
export async function catalogue(ctx:OrderRuntime,c:Campaign,m:Market,signal:AbortSignal,inputs?:ReturnType<typeof marketInputs>,published?:ReturnType<typeof publishedFields>){
 const market={clientId:c.clientId,marketId:m.id,year:c.year};
 const prior={...market,year:c.year-1};
 const flight={start:m.start||c.year+'-01-01',end:m.end||c.year+'-12-31'};
 const load=marketQuoteLoader(ctx.supabase,signal);
 const paid=inputs?.paid??verifiedInputs(ctx.admin,prior,'past-broadcast');
 const spots=verifiedInputs(ctx.admin,prior,'past-broadcast-placement');
 const directoryTask=Promise.resolve(inputs?.directory??ctx.share.directory());
 const researchTask=directoryTask.then(directory=>{
  const read=(sheet:'tv'|'radio')=>broadcastOrderResearch(directory.data,{
   ...market,workflow:'broadcast',sheet,page:1,q:'',campaignFlight:{...flight,campaignId:c.id}
  },load,undefined,true,false);
  return Promise.allSettled([read('tv'),read('radio')]);
 });
 const [research,history,placements,digital,entries,identities]=await Promise.all([
  researchTask,paid,spots,digitalQuotes(ctx,market),inputs?.entries??catalogEntries(ctx,c,m.id,true),
  Promise.all([paid,spots]).then(([h,p])=>readBroadcastSlotIdentities(ctx.admin,prior,h.records,p.records))
 ]);
 const sheets={TV:research[0].status==='fulfilled'?research[0].value:null,
  Radio:research[1].status==='fulfilled'?research[1].value:null};
 const media=['TV','Radio'] as const;
 const unavailable=media.filter(key=>!sheets[key]);
 const priorRates=Object.fromEntries(media.map(key=>[key,history.records.filter(r=>r.payload.media===key)
  .map(r=>({...r.payload,source:r.source_ref}))]));
 // Reuse the workbook's quote, period and audience calculations with just the campaign flight.
 const dataset=heatMapDataset({...flight,lines:[],number:'',date:'',clientName:'',vendor:'',rep:'',buyer:'',buyerEmail:'',billing:'',terms:'',notes:''},
  {market:m.title,marketId:m.id,year:c.year,budget:m.available??0,campaign:c.id,orderId:'',revision:0,
   sheets,identities,priorRates,priorPlacements:placements.records.map(r=>r.payload),unavailable});
 dataset.cards=dataset.cards.map(card=>({...card,...submissionFields(card,c.id,m.id)}));
 const cards=await regionalRateCards(ctx.admin,c.clientId,dataset,[],{TV:sheets.TV?.rows,Radio:sheets.Radio?.rows},true,signal,(await directoryTask).data);
 const unquoted=entries.map(entry=>{
  const line=catalogLine(entry,m.id);
  return {...placement(line),notesOnly:programSummary(entry),vendor:entry.details.vendor,key:quoteKey(line.media,line.id,line.start,line.end)};
 });
 const offers=regionsOffers(dataset);
 const slots=new Map([...offers.quoted,...offers.ranked].map(s=>[s.id,s]));
 const reviews=new Map(negotiationRows(offers,m.region==='Mid').map(s=>[s.id,s]));
 const radio=new Map(offers.radioSubmissions?.map(q=>[q.id,q.reasons.join(' ')]));
 const sheet=await published;
 const metadata=placementFields(m.id,[...slots.values()].map(slot=>{
  const row=reviews.get(slot.id)??slot;
  return {...row,radioQuoteStatus:row.radioQuoteStatus||radio.get(row.id)};
 }),sheet??new Map());
 // Use the team's placement IDs for the KWWL pilot. Neither a price nor
 // permission to schedule can originate from the spreadsheet.
 const kwwlIds=c.id==='d4d1cf68-9534-4573-aa04-038badd64625'&&c.year===2027&&
  m.id==='epic3-iowa-city-cedar-rapids'&&m.region==='Mid'&&sheet?
  new Set([...sheet.values()].flatMap(f=>f?.market===m.id&&f.medium==='TV'&&/^KWWL(?:-|$)/.test(f.station)?[f.id]:[])):undefined;
 const planning=workbookDigitalPlans(c,m.id,flight)
  .filter(draft=>!digital.some(q=>q.replacesLineId&&supersedesWorkbookYouTubePlan(draft,q.line)))
  .map(draft=>({
  ...placement(draft),key:quoteKey('Digital',draft.id,draft.start,draft.end),
  midDigitalPlan:isMidWorkbookDigitalPlanId(draft.id),
 }));
 const priced=cards.map(card=>{
  const slot=slots.get(card.id)!;
  const cpms=rankedCpms(slot);
  const fields=metadata.get(card.id);
  const rate=rankedQuote(slot).rate;
  const sheetAudience=fields&&sheet&&tvSheetAudience(sheet.get(fields.placementId),m.id,slot,rate);
  return {...card,...fields,...submissionLabels(card,c.id,m.id),key:quoteKey(card.medium,card.researchRowId!,card.quoteStart,card.quoteEnd),
   ...(kwwlIds?.size&&card.medium==='TV'&&card.station==='KWWL-TV'?{onKwwlSheet:kwwlIds.has(fields?.placementId??'')}:{}),
   rank:slot.rank?negotiationLabel(slot):undefined,program:rankedProgram(slot),rate,sheetAudience,
   radioQuoteDates:slot.radioQuoteDates,quotedImpressionsPerSpot:cpms.submittedImpressions,
   priorImpressionsPerSpot:cpms.priorImpressions,priorCpm:cpms.prior,quotedCpm:cpms.submitted};
 }).map(card=>({...card,rangeToken:rangeToken(card)}));
 const rotations=savedRanges(await (inputs?.saved??decisions(ctx,c,m)),priced,{...m,...flight});
 return {unavailable,unquoted,planning,cards:priced,ranges:rotations.ranges,missingRanges:rotations.unavailable,
  digital:digital.filter(q=>!q.replacesLineId).map(q=>({...placement(q.line),vendor:q.firm,key:quoteKey('Digital',q.line.id,q.line.start,q.line.end)})),
  digitalAmendments:digital.flatMap(q=>q.replacesLineId?[{...placement(q.line),vendor:q.firm,replacesLineId:q.replacesLineId}]:[])};
}

const input=z.object({market:z.string(),key:z.string().max(1200),version:z.number().int().nonnegative(),
 rate:z.number().int().positive().max(100_000_000_000).optional(),note:z.string().max(5000),approve:z.boolean()}).strict()
 .refine(v=>v.rate!==undefined||(!v.approve&&(v.version>0||v.note.trim().length>0)));
export async function negotiate(ctx:OrderRuntime,c:Campaign,raw:unknown,signal:AbortSignal){
 if(raw&&typeof raw==='object'&&'range' in raw){
  const parsed=createRangeInput.safeParse(raw);
  check(parsed.success,'Choose 2–17 programs, enter a positive rate and check the impressions.');
  const {market,range,rate,note,approve}=parsed.data,m=marketFor(c,market);
  const offers=await catalogue(ctx,c,m,signal);
  const key=rangeKey(range),combined=resolveRange(key,offers.cards,{...m,start:m.start||c.year+'-01-01',end:m.end||c.year+'-12-31'});
  check(!combined.gaps.length||parsed.data.confirmGap,'Confirm the full negotiated time window.');
  checkRangeNote(combined,note);
  check(!offers.ranges.some(r=>r.key===key),'This range already exists. Edit its negotiated price instead.');
  const decision=await saveDecision(ctx,c,m,combined.media,{market,key,rate,note,approve,version:0});
  return {decision,offer:rangeOffer(combined,decision.id)};
 }
 const parsed=input.safeParse(raw);
 check(parsed.success,'Check the negotiated price and note.');
 const v=parsed.data,m=marketFor(c,v.market);
 const offers=await catalogue(ctx,c,m,signal);
 const range=offers.ranges.find(r=>r.key===v.key);
 if(range){
  check(v.version>0,'Create the negotiated range from its source programs.');
  checkRangeNote(resolveRange(v.key,offers.cards,m),v.note);
  return saveDecision(ctx,c,m,range.media,v);
 }
 if(v.rate!==undefined)check(!offers.unquoted.some(o=>o.key===v.key&&o.notesOnly),'Edit individual program rates separately.');
 const matches=[...offers.cards.filter(o=>o.key===v.key).map(o=>o.medium),
  ...[...offers.digital,...offers.unquoted].filter(o=>o.key===v.key).map(o=>o.media)];
 check(matches.length===1,'The source quote is missing or ambiguous. Reload the market before saving.');
 return saveDecision(ctx,c,m,matches[0],v);
}
export async function saveDecision(ctx:OrderRuntime,c:Campaign,m:Market,media:Medium,v:z.infer<typeof input>){
 const where={...scope(c,m),media,quote_key:v.key};
 const now=new Date().toISOString(),actor=ctx.user.id;
 // Omit rate on note-only updates so the database retains both prices.
 const values={...(v.rate===undefined?{}:{rate:v.rate}),note:v.note,updated_by:actor,updated_at:now,version:v.version+1,
  ...(v.approve?{approved_rate:v.rate,approved_by:actor,approved_at:now}:{})};
 const query=ctx.admin.from(table);
 const write=v.version===0?query.insert({...where,...values}):query.update(values).match({...where,version:v.version});
 const {data,error}=await write.select(fields).maybeSingle();
 if(error&&error.code!=='23505')throw new StorageError('Could not save this negotiation. Your edits are still open.');
 if(!data)throw new Conflict('This negotiation has changed. Reload to review the latest price.');
 return data as Decision;
}

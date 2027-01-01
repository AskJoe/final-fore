import {approvedPdf, authorizedImport, downloadTarget, recordPdfApproval, reviewTarget, verifyIssuedFile} from '@/lib/orders/approved-pdf';
import {assertBuyingReview} from '@/lib/orders/review-runtime';
import {loadBuyingPolicy} from '@/lib/orders/order-policy';
import { createHash } from 'node:crypto';
import type {BroadcastEvidence} from '@/lib/orders/broadcast-comparison';
import {readFile} from 'node:fs/promises';
import { AccessError } from '@/lib/access';
import { MARKETS } from '@/lib/domain/catalogs';
import type { Directory } from '@/lib/domain/directory';
import { check, Conflict, object, today, type Data } from '@/lib/domain/types';
import { failure, json, privateHeaders, sameOrigin } from '@/lib/http';
import { ORDER_PDF_VERSION, renderOrderPdf } from '@/lib/orders/pdf';
import { isMarketOrder, marketOrderKey } from '@/lib/orders/market-order';
import {clientPdfFilename,clientPreviewHeader,workingNumber} from '@/lib/orders/client-version';
import {officialClientDocument} from '@/lib/orders/client-issue';
import { orderMediaTotals } from '@/lib/orders/metrics';
import { verifyDraftSources } from '@/lib/orders/provenance';
import { archiveOrderSeed, loadOrderArchive, marketBroadcastHistory, orderOpportunities, searchOrderArchive, type ResearchQuery } from '@/lib/orders/sources';
import { cleanOrderDocument, orderStore, orderTotal, validateOrderForIssue, type OrderAction, type OrderDocument, type OrderLine, type OrderIssue, type RegionalOrder } from '@/lib/orders/store';
import { campaignKey, orderKey, Service } from '@/lib/service';
import { StorageError } from '@/lib/store';
import { orderRuntime as context, ordersSecret } from '@/lib/orders/runtime';
import { loadOrderResearch } from '@/lib/orders/research-service';
import { verifyChangedOrderInputs } from '@/lib/orders/quote-check';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const bucket = 'ff-order-pdfs';
const commands = new Set<OrderAction>([
  'saveOrder', 'saveCalendar', 'saveDeadline', 'saveMarketDeadlines', 'recordCopySend', 'createRevision', 'reviseOrder',
  'restoreRevision', 'recordSend', 'correctSend', 'finalizeOrder', 'recordDownload',
]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const marketNames = Object.fromEntries(Object.entries(MARKETS).map(([id, market]) => [id, String(market.name)]));
const hash = (bytes: ArrayBuffer | Uint8Array) => createHash('sha256').update(new Uint8Array(bytes)).digest('hex');

function findClient(directory: Directory, clientId: unknown) {
  const client = directory.clients.find(client => client.id === clientId);
  check(client, 'Choose a client from the directory.');
  return client;
}
function ensureMarket(client: Data, marketId: unknown): asserts marketId is string {
  check(typeof marketId === 'string' && Object.hasOwn(MARKETS, marketId) && client.marketIds.includes(marketId),
    'Choose a market assigned to this client.');
}
function yearNumber(value: unknown) {
  const year = Number(value);
  check(Number.isInteger(year) && year >= 2000 && year <= 2100, 'Enter an order year from 2000 to 2100.');
  return year;
}
function requireId(value: unknown): asserts value is string {
  check(typeof value === 'string' && uuid.test(value), 'Invalid order or calendar reference.');
}
function workflowName(value: unknown): 'digital' | 'broadcast' {
  check(value === 'digital' || value === 'broadcast', 'Choose an order workflow.');
  return value;
}
function validStep(value: unknown) {
  return value === 'tv' || value === 'radio' || value === 'digital' || value === 'copy' ? value : undefined;
}
function stripPrivate(result: unknown): unknown {
  if (Array.isArray(result)) return result.map(stripPrivate);
  if (!object(result)) return result;
  return Object.fromEntries(Object.entries(result)
    .filter(([key]) => key !== 'storageKey' && key !== 'storage_key')
    .map(([key, value]) => [key, stripPrivate(value)]));
}

function legacySummary(record: Data, clientId: string, year: number) {
  const src = record.payload?.source;
  if (!src || (src.clientId === 'weed-man' ? 'epic3' : (src.clientId ?? 'epic3')) !== clientId ||
    Number(src.year) !== year || !src.campaignId || !src.marketId) return null;
  const details = record.payload.details ?? {};
  const media = [...new Set<string>([
    ...(details.broadcast ?? []).map((line: Data) => line.channel === 'r4' ? 'TV' : 'Radio'),
    ...(src.lines ?? []).filter((line: Data) => line.kind === 'digital').map(() => 'Digital'),
  ])];
  const params = new URLSearchParams({ campaign: src.campaignId, market: src.marketId });
  return {campaignId:src.campaignId, marketId:src.marketId, title:details.orderNumber || src.campaignName || 'Campaign order',
    clientId, year, media, href:'/orders.html?' + params.toString()};
}

async function seed(directory: Directory, input: Data) {
  const client = findClient(directory, input.clientId);
  const year = yearNumber(input.year);
  const requestedWorkflow = workflowName(input.workflow);
  check(!input.archiveId, 'Open the shared market order to use historical evidence.');
  const workflow = 'broadcast' as const;
  const marketId: unknown = input.marketId || input.marketIds?.[0];
  ensureMarket(client, marketId);
  check(!input.marketIds || Array.isArray(input.marketIds) && input.marketIds.length === 1 && input.marketIds[0] === marketId,
    'Choose one market per order.');
  const marketIds = [marketId];
  const originKey = marketOrderKey(client.id, year, marketId);
  const key = input.originKey || input.key;
  check(!key || key === originKey || requestedWorkflow === 'digital' &&
    key === ['digital', client.id, year, marketId].join('|'),
    'This order opportunity is no longer available. Reopen it before saving.');
  const template = archiveOrderSeed(null, directory, {archiveId:'',workflow,clientId:client.id,year,marketIds});
  const scope = {clientId:client.id,year,workflow};
  const document: OrderDocument = {
    ...template.header,
    lines: [],
  };
  return {document,...scope,marketIds,originKey,
    firmId:null,repId:null,archiveId:null,seed:template.source};
}

async function researchResponse(directory: Directory, params: URLSearchParams, memberClient: OrderContext['supabase'],
  { clientId, marketId, year }: { clientId: string; marketId: string; year: number },
  filters: Pick<ResearchQuery, 'selection' | 'shortlist'> = {}) {
  return json(await loadOrderResearch(directory,params,memberClient,{clientId,marketId,year},filters));
}

export async function GET(request: Request) {
  try {
    const ctx = await context();
    const params = new URL(request.url).searchParams;
    const get = (key: string) => params.get(key) ?? '';
    const view = get('view') || (get('id') ? 'order' : 'workspace');
    if (view === 'approval') {
      const id=get('id');
      requireId(id);
      const issueId=get('issueId');
      if(issueId)requireId(issueId);
      const approved=await approvedPdf(ctx.admin,id,issueId||undefined);
      if(!approved&&issueId&&get('sha256')){
        const order=await ctx.orders.readRegionalOrder(id);
        if(!order?.currentIssue)throw new Conflict('Review the current issued PDF first.');
        const issue=reviewTarget(order,{issueId,expectedRevision:Number(get('revision')),sha256:order.currentIssue.sha256});
        const file=await authorizedImport(ctx.admin,id,issue,get('sha256'));
        return json({approved,authorized:{number:file.number,sha256:file.sha256,bytes:file.bytes}});
      }
      return json({approved});
    }
    if (view === 'approved-pdf') return await serveIssuedPdf(ctx,{id:get('id'),issueId:get('issueId')},false,true);
    if (view === 'issued-pdf') return await serveIssuedPdf(ctx, {id: get('id'), issueId: get('issueId')});
    if (view === 'saved-pdf') {
      const id=get('id'),revision=Number(get('revision'));
      requireId(id);
      check(Number.isSafeInteger(revision)&&revision>0,'Choose a saved revision.');
      const order=await ctx.orders.readRegionalOrder(id);
      if(!order)throw new AccessError('Order not found.',404);
      if(order.revision!==revision)throw new Conflict('The order changed. Reload to download the current saved revision.');
      const market=isMarketOrder(order);
      const issue=order.currentIssue;
      // Preserve the approved file for the exact current revision. Working drafts
      // and unapproved market previews continue to render their current layout.
      if(issue){
        const receipt=market?await approvedPdf(ctx.admin,id,issue.id):null;
        if(!market||receipt)return await issuedResponse(ctx,order,issue,receipt,false);
      }
      const document=market?{...order.document,...clientPreviewHeader(order)}:order.document;
      const bytes=await renderOrderPdf(document,marketNames,market,!issue);
      const filename=market?clientPdfFilename((document.number||'Media-Order')+'-preview'):'Media-Order-draft-v'+revision+'.pdf';
      return new Response(new Uint8Array(bytes),{headers:{...privateHeaders,'Content-Type':'application/pdf',
        'Content-Disposition':(issue?'inline':'attachment')+'; filename="'+filename+'"'}});
    }
    if (view === 'order') {
      requireId(get('id'));
      const order = await ctx.orders.readOrder(get('id'));
      if (!order) throw new AccessError('Order not found.',404);
      return json(stripPrivate(order));
    }
    const {data:directory} = await ctx.share.directory();
    const clients = directory.clients.filter(client => client.active !== false)
      .map(client => ({id:String(client.id),name:String(client.name),marketIds:(client.marketIds ?? []) as string[]}));
    const date = today();
    const defaultYear = Number(date.slice(0,4)) + (Number(date.slice(5,7)) >= 10 ? 1 : 0);
    const year = yearNumber(get('year') || defaultYear);
    const clientId = get('clientId') || clients[0]?.id;
    if (!clientId && view === 'workspace') return json({clients:[],markets:[],calendars:[],orders:[],opportunities:[],legacyOrders:[],year});
    const client = findClient(directory, clientId);
    const marketId = get('marketId');
    if (marketId) ensureMarket(client, marketId);
    if(view==='broadcast-comparisons'){
      const file=process.env.FINAL_FORE_COMPARISON_PATH||(process.env.NODE_ENV==='development'?'data/south-broadcast-comparisons.json':'');
      if(!file)return json([]);
      const comparisons:BroadcastEvidence[]=JSON.parse(await readFile(file,'utf8'));
      const allowed=new Set(client.marketIds as string[]);
      return json(year===2027&&clientId==='epic3'?comparisons.filter(r=>allowed.has(r.marketId)&&(!marketId||r.marketId===marketId)):[]);
    }
    const marketDirectory = () => clients.flatMap(item => item.marketIds).filter(id => marketNames[id])
      .map(id => ({id,name:marketNames[id]}));
    if (view === 'campaign-budget') {
      const marketIds = (client.marketIds as string[]).filter(id => Object.hasOwn(marketNames, id));
      const origin = (id: string) => marketOrderKey(clientId, year, id);
      const drafts = marketIds.length ? await ctx.admin.from('ff_order_drafts')
        .select('year,origin_key,market_ids,lines:document->lines').eq('client_id',clientId)
        .in('year',[year,year-1]).eq('workflow','broadcast')
        .in('origin_key',marketIds.flatMap(id=>[origin(id),marketOrderKey(clientId,year-1,id)]))
        : {data:[],error:null};
      if (drafts.error) throw new StorageError('Unable to load campaign order budgets.');
      const saved = new Map((drafts.data as {year:number;origin_key:string;market_ids:string[];lines:OrderLine[]}[])
        .filter(order=>order.market_ids.length===1).map(order=>[order.origin_key,order.lines]));
      const amounts = marketIds.map(id=>{
        const previous = saved.get(marketOrderKey(clientId,year-1,id));
        const baseline = previous ? orderTotal({lines:previous} as OrderDocument) : null;
        const lines = saved.get(origin(id));
        const totals = lines ? orderMediaTotals(lines) : null;
        const actual = totals ? totals.broadcast + totals.digital : null;
        return [id,{baseline,actual,broadcast:totals?.broadcast ?? null,digital:totals?.digital ?? null,placements:lines?.length ?? 0}] as const;
      });
      return json({priorYear:year-1,markets:Object.fromEntries(amounts)});
    }
    if (view === 'seed') {
      const campaignId=get('campaignId');
      const [draft, campaign] = await Promise.all([
        seed(directory,{clientId,year,marketId,workflow:get('workflow'),step:get('step'),key:get('key')||get('seed'),archiveId:get('archiveId')}),
        campaignId ? ctx.directoryStore.get(campaignKey(campaignId)) : null]);
      const existing = await ctx.admin.from('ff_order_drafts').select('id')
        .eq('client_id', clientId).eq('year', year).eq('workflow', draft.workflow).eq('origin_key', draft.originKey).maybeSingle();
      if (existing.error) throw new StorageError('Unable to look up the saved order.');
      const details=campaign?.payload;
      const market=details?.clientId===clientId&&details.year===year&&details.workflow===draft.workflow
        ? details.markets.find((item:Data)=>item.marketId===marketId) : undefined;
      if(market){
        const dates=details!.regions?.[market.region];
        draft.document.start=market.start||dates?.start||details!.start||'';
        draft.document.end=market.end||dates?.end||details!.end||'';
      }
      const marketProposed=market && !market.sharedBudgetMarketId ? (market.override ?? null) : undefined;
      const scope = get('includeScope') === '1' ? { clients, clientId, year, markets: marketDirectory(), orders: [], calendars: [], canEdit: true } : undefined;
      return json({...draft,marketProposed,scope,order:existing.data ? stripPrivate(await ctx.orders.readOrder(existing.data.id)) : null});
    }
    if (view === 'market-history') {
      const media = get('media');
      check(media === 'TV' || media === 'Radio', 'Choose TV or Radio history.');
      return json(marketBroadcastHistory(await loadOrderArchive(), directory, { clientId, marketId, media, year: year - 1 }));
    }
    if (view === 'archive') {
      const archive = await loadOrderArchive();
      return json(await searchOrderArchive(archive,directory,{clientId,marketId,year:Number(get('archiveYear') || (get('year') || '2026')),
        media:get('media'),q:get('q').slice(0,200),page:Number(get('page')||1),
        workflow:get('workflow'),rep:get('rep'),firm:get('firm'),sort:get('sort')}));
    }
    if (view === 'research') return await researchResponse(directory, params, ctx.supabase, {clientId,marketId,year});
    check(view === 'workspace','Unknown Orders view.');
    if (get('scope') === 'directory') {
      return json({clients,clientId,year,markets:marketDirectory(),orders:[],calendars:[],canEdit:true});
    }
    const history = get('scope') === 'history';
    const [state,legacy] = await Promise.all([
      ctx.orders.readWorkspace(clientId,year),ctx.directoryStore.list('campaign_order'),
    ]);
    const legacyOrders = legacy.map(row=>legacySummary(row,clientId,year)).filter(row=>row&&client.marketIds.includes(row.marketId));
    if (history) {
      return json({clients,clientId,year,markets:marketDirectory(),orders:state.orders.filter(order=>!isMarketOrder(order)),calendars:[],legacyOrders,canEdit:true});
    }
    return json({
      ...state,clients,clientId,year,
      markets:marketDirectory(),
      opportunities:await orderOpportunities(null,directory,{clientId,year,marketWide:true}),
      legacyOrders,
      canEdit:true,
    });
  } catch(error) { return failure(error); }
}

type OrderContext = Awaited<ReturnType<typeof context>>;
async function pdfBytes(ctx: OrderContext, storageKey: string) {
  const {data,error} = await ctx.admin.storage.from(bucket).download(storageKey);
  if (error || !data) throw new StorageError('The issued PDF is unavailable. Try again.');
  return new Uint8Array(await data.arrayBuffer());
}

async function issuePdf(ctx: OrderContext, input: Data, regional: boolean) {
  requireId(input.id);
  const read = regional ? ctx.orders.readRegionalOrder : ctx.orders.readOrder;
  let draft = await read(input.id);
  if (!draft) throw new AccessError('Order not found.',404);
  check(Number.isSafeInteger(input.expectedRevision),'Reload the saved revision before finalizing.');
  if (draft.revision !== input.expectedRevision) throw new Conflict('This order changed. Reopen it before finalizing.');
  const previous = draft.issues.find(issue=>issue.revision === input.expectedRevision);
  if (previous && !input.newVersionFrom) return json(stripPrivate(draft));
  check(draft.workflow !== 'digital', 'Open the shared market order to finalize Digital placements.');
  const clientOrder = isMarketOrder(draft);
  check(!clientOrder || object(input.versionDetails),'Reload the order and use Finalize & Download to review the final PDF details.');
  const document = clientOrder ? officialClientDocument(draft,input.versionDetails) : draft.document;
  // The PDF date belongs to the archived version. Leave the order's saved fields intact.
  const printable=clientOrder&&!document.date?{...document,date:today()}:document;
  validateOrderForIssue(printable, clientOrder);
  if(clientOrder)await assertBuyingReview(ctx,draft);
  if (input.newVersionFrom) {
    check(clientOrder && previous && previous.id===input.newVersionFrom,'Reopen the current order to create a new version.');
  }
  // Verify the PDF before changing the order. Distinguish competing edits to the same header.
  const variant=clientOrder?'-'+hash(Buffer.from(JSON.stringify(printable))):'';
  const storageKey = draft.id + '/' + draft.revision + '-' + ORDER_PDF_VERSION + variant + '.pdf';
  const storage = ctx.admin.storage.from(bucket);
  const info = await storage.info(storageKey);
  if (!info.data) {
    const bytes = await renderOrderPdf(printable, marketNames, clientOrder);
    await storage.upload(storageKey, bytes, {contentType:'application/pdf',upsert:false});
  }
  const persisted = await pdfBytes(ctx,storageKey);
  check(Buffer.from(persisted.subarray(0,5)).toString('ascii') === '%PDF-','The order PDF could not be verified.');
  // Send events can change while the PDF renders without advancing the draft revision.
  if(clientOrder && object(input.versionDetails) && input.versionDetails.reissueId!==undefined){
    const current=await ctx.orders.readRegionalOrder(input.id);
    if(!current||current.revision!==draft.revision)throw new Conflict('The order changed. Reload before finalizing.');
    officialClientDocument(current,input.versionDetails);
  }
  if (input.newVersionFrom) {
    draft=await ctx.orders.regionalCommand(ctx.user.id,'createRevision',{
      id:draft.id,expectedRevision:draft.revision,operationId:crypto.randomUUID(),
    });
  }
  if (clientOrder && document!==draft.document) {
    // The number and external-version acknowledgement are server-generated.
    draft=await ctx.orders.regionalCommand(ctx.user.id,'saveOrder',{
      id:draft.id,expectedRevision:draft.revision,operationId:crypto.randomUUID(),document,
    });
  }
  const finalize = regional ? ctx.orders.regionalCommand : ctx.orders.command;
  return json(stripPrivate(await finalize(ctx.user.id,'finalizeOrder',{
    id:draft.id,expectedRevision:draft.revision,operationId:input.operationId,
    artifact:{storageKey,sha256:hash(persisted),bytes:persisted.byteLength,templateVersion:ORDER_PDF_VERSION},
  })));
}

async function approveIssuedPdf(ctx:OrderContext,input:Data) {
  requireId(input.id);
  requireId(input.issueId);
  requireId(input.operationId);
  check(Number.isSafeInteger(input.expectedRevision)&&typeof input.sha256==='string'&&/^[a-f0-9]{64}$/.test(input.sha256),
    'Review the issued PDF before approving.');
  const order=await ctx.orders.readRegionalOrder(input.id);
  if(!order)throw new AccessError('Order not found.',404);
  const issue=reviewTarget(order,{issueId:input.issueId,expectedRevision:input.expectedRevision,sha256:input.sha256});
  if(!issue.storageKey)throw new StorageError('The issued PDF is unavailable. Try again.');
  verifyIssuedFile(issue,await pdfBytes(ctx,issue.storageKey));
  await assertBuyingReview(ctx,order);
  return json({approved:await recordPdfApproval(ctx,order.id,issue)});
}

async function serveIssuedPdf(ctx: OrderContext, input: Data, download = false, requireApproval = false) {
  requireId(input.id);
  requireId(input.issueId);
  const order = await ctx.orders.readRegionalOrder(input.id);
  const issue = order?.issues.find(issue => issue.id === input.issueId);
  if (!order || !issue) throw new AccessError('Issued order not found.',404);
  const receipt=isMarketOrder(order)?await approvedPdf(ctx.admin,order.id,issue.id):null;
  const response=await issuedResponse(ctx,order,issue,receipt,download||requireApproval,requireApproval);
  if (download) await ctx.orders.regionalCommand(ctx.user.id,'recordDownload',{id:order.id,issueId:issue.id,operationId:input.operationId});
  return response;
}

async function issuedResponse(ctx:OrderContext,order:RegionalOrder,issue:OrderIssue,
  receipt:Awaited<ReturnType<typeof approvedPdf>>,attachment:boolean,requireApproval=false){
  const source=await downloadTarget(ctx.admin,order.id,issue,receipt,requireApproval);
  if(!source.storageKey)throw new StorageError('The issued PDF is unavailable. Try again.');
  const bytes=await pdfBytes(ctx,source.storageKey);
  verifyIssuedFile(source,bytes,receipt??undefined);
  const name = (issue.number || 'Media-Order').replace(/[^a-z0-9._-]+/gi,'-').slice(0,100);
  return new Response(bytes.buffer as ArrayBuffer,{headers:{...privateHeaders,'Content-Type':'application/pdf',
    'Content-Disposition':(attachment ? 'attachment' : 'inline') + '; filename="' +
      (isMarketOrder(order)?clientPdfFilename(name):name+'-v'+issue.revision+'.pdf')+'"'}});
}

// Import an already-reviewed, pre-authorized copy without saving or reissuing.
async function importApprovedPdf(request:Request,params:URLSearchParams){
  const id=params.get('id'),issueId=params.get('issueId'),revision=Number(params.get('revision'));
  requireId(id);
  requireId(issueId);
  const ctx=await context();
  const order=await ctx.orders.readRegionalOrder(id);
  if(!order?.currentIssue)throw new Conflict('Review the current issued PDF first.');
  const issue=reviewTarget(order,{issueId,expectedRevision:revision,sha256:order.currentIssue.sha256});
  const digest=params.get('sha256')??'';
  const source=await authorizedImport(ctx.admin,id,issue,digest);
  const existing=await approvedPdf(ctx.admin,id,issueId);
  if(existing&&existing.sha256!==digest)throw new Conflict('A different PDF is already approved.');
  if(request.headers.get('content-type')!=='application/pdf'||Number(request.headers.get('content-length'))!==source.bytes)
    return json({error:'Choose the exact approved PDF.'},400);
  const bytes=new Uint8Array(await request.arrayBuffer());
  check(bytes.length===source.bytes&&hash(bytes)===digest&&Buffer.from(bytes.subarray(0,5)).toString()==='%PDF-',
    'The file differs from the approved PDF.');
  await assertBuyingReview(ctx,order);
  if(!existing){
    const {error}=await ctx.admin.storage.from(bucket).upload(source.storageKey,bytes,{contentType:'application/pdf',upsert:false});
    if(error&&String(error.statusCode)!=='409')throw new StorageError('Could not store the approved PDF.');
  }
  verifyIssuedFile(source,await pdfBytes(ctx,source.storageKey),existing??undefined);
  return json({approved:existing??await recordPdfApproval(ctx,id,source)});
}

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) throw new AccessError('This action must come from Final Fore.',403);
    const importParams=new URL(request.url).searchParams;
    if(importParams.get('view')==='import-approved-pdf')return await importApprovedPdf(request,importParams);
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
      return json({error:'Expected JSON.'},415);
    }
    const ctx = await context();
    const limit=1_000_000;
    if (Number(request.headers.get('content-length')) > limit) return json({error:'This order is too large to save.'},413);
    const reader=request.body?.getReader();
    if (!reader) return json({error:'Expected a request body.'},400);
    const chunks:Uint8Array[]=[];
    let size=0;
    while (true) {
      const {value,done}=await reader.read();
      if (done) break;
      size+=value.byteLength;
      if (size>limit) {
        await reader.cancel();
        return json({error:'This order is too large to save.'},413);
      }
      chunks.push(value);
    }
    const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const params = new URL(request.url).searchParams;
    if (params.get('view') === 'research') {
      check(object(input) && (input.mode !== undefined || input.shortlist !== undefined), 'Choose a valid research selection.');
      const filters: Pick<ResearchQuery, 'selection' | 'shortlist'> = {};
      if (input.mode !== undefined) {
        check((input.mode === 'selected' || input.mode === 'unselected') && Array.isArray(input.keys)
          && input.keys.length <= 200 && input.keys.every((key: unknown) => typeof key === 'string' && key.length <= 4000),
        'Choose a valid research selection.');
        filters.selection = { mode: input.mode, keys: new Set<string>(input.keys) };
      }
      if (input.shortlist !== undefined) {
        const shortlist = input.shortlist;
        check(object(shortlist) && (shortlist.mode === 'shortlisted' || shortlist.mode === 'unshortlisted')
          && Array.isArray(shortlist.ids) && shortlist.ids.every((id: unknown) => typeof id === 'string' && id.length <= 400),
        'Choose a valid research shortlist.');
        filters.shortlist = { mode: shortlist.mode, ids: new Set<string>(shortlist.ids) };
      }
      const { data: directory } = await ctx.share.directory();
      return await researchResponse(directory, params, ctx.supabase, {
        clientId: params.get('clientId') ?? '', marketId: params.get('marketId') ?? '', year: yearNumber(params.get('year')),
      }, filters);
    }
    if (params.get('view')==='regional' && object(input) && input.action==='approvePdf')
      return await approveIssuedPdf(ctx,input);
    check(object(input) && commands.has(input.action),'Unknown Orders action.');
    requireId(input.operationId);
    const action = input.action;
    const regional = params.get('view') === 'regional';
    if (action === 'finalizeOrder') return await issuePdf(ctx,input,regional);
    if (action === 'recordDownload') return await serveIssuedPdf(ctx,input,true);
    if (action === 'saveOrder') {
      let scope;
      if (input.id) {
        requireId(input.id);
        scope = await ctx.orders.readOrder(input.id);
        if (!scope) throw new AccessError('Order not found.',404);
        check(scope.workflow !== 'digital', 'Open the shared market order to edit Digital placements.');
      } else {
        scope = await seed((await ctx.share.directory()).data,input);
        const {clientId,year,workflow,marketIds,originKey,firmId,repId,seed:source} = scope;
        Object.assign(input,{clientId,year,workflow,marketIds,originKey,firmId,repId,seed:source});
      }
      verifyDraftSources(input.document,scope,ordersSecret(),input.id ? scope.document : null,
        input.id ? null : scope.document);
      input.document = cleanOrderDocument(input.document,scope);
      if ('issues' in scope && scope.issues.length && isMarketOrder(scope)) {
        input.document.number=workingNumber({...scope,document:input.document});
      }
      await verifyChangedOrderInputs(ctx.admin,ctx.supabase,(await ctx.share.directory()).data,scope,input.document,
        input.id ? scope.document : undefined,market=>loadBuyingPolicy(ctx.admin,market).then(result=>result.effective));
    }
    if (regional && (action === 'createRevision' || action === 'recordSend')) {
      requireId(input.id);
      const draft = await ctx.orders.readRegionalOrder(input.id);
      if (!draft) throw new AccessError('Order not found.',404);
      check(draft.workflow !== 'digital', 'Open the shared market order to edit Digital placements.');
      return json(stripPrivate(await ctx.orders.regionalCommand(ctx.user.id,action,input)));
    }
    if (action === 'createRevision' || action === 'reviseOrder' || action === 'restoreRevision') {
      requireId(input.id);
      const draft = await ctx.orders.readOrder(input.id);
      if (!draft) throw new AccessError('Order not found.',404);
      check(draft.workflow !== 'digital', 'Open the shared market order to edit Digital placements.');
      if(action==='restoreRevision' && isMarketOrder(draft) && draft.issues.length){
        const snapshot=draft.history.find(event=>event.type==='saved'&&event.id===input.eventId)?.detail.after;
        check(object(snapshot),'Choose a saved revision from this order.');
        // Restore the content without rewinding the official order number.
        return json(stripPrivate(await ctx.orders.command(ctx.user.id,'saveOrder',{
          id:draft.id,expectedRevision:input.expectedRevision,operationId:input.operationId,
          document:{...snapshot,number:workingNumber(draft)},
        })));
      }
    }
    if (action === 'saveCalendar') {
      const client = findClient((await ctx.share.directory()).data,input.clientId);
      check(client.active !== false,'Choose an active client to save this calendar.');
      input.year = yearNumber(input.year);
    }
    if (action === 'saveDeadline' || action === 'saveMarketDeadlines') {
      requireId(input.calendarId);
      const calendar = await ctx.orders.readCalendar(input.calendarId);
      if (!calendar) throw new AccessError('Calendar not found.',404);
      ensureMarket(findClient((await ctx.share.directory()).data,calendar.clientId),input.marketId);
      if (action === 'saveDeadline' && input.legacyRefs !== undefined) {
        check(Array.isArray(input.legacyRefs) && input.legacyRefs.length <= 30,'Too many linked orders.');
        input.legacyRefs = await Promise.all(input.legacyRefs.map(async (ref: Data)=>{
          check(object(ref) && typeof ref.campaignId === 'string' && ref.campaignId.length <= 80 && ref.marketId === input.marketId,
            'Choose a saved campaign order for this market.');
          const row = await ctx.directoryStore.get(orderKey(ref.campaignId,ref.marketId));
          const order = row ? legacySummary(row,calendar.clientId,calendar.year) : null;
          const step = validStep(input.step);
          check(order && step && (step === 'copy' || (step !== 'digital' && order.media.some(m => m.toLowerCase() === step))),
            'The linked order does not match this deadline.');
          return {campaignId:order.campaignId,marketId:order.marketId,title:order.title};
        }));
      }
    }
    return json(stripPrivate(await ctx.orders.command(ctx.user.id,action,input)));
  } catch(error) { return failure(error); }
}

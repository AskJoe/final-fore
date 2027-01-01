import { validOrderDate } from './dates';
import { assignmentCount, spotAssignmentsSchema, type SpotAssignments } from './spot-assignments';
export { validOrderDate } from './dates';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AccessError } from '../access-error';
import { Conflict, InputError, check, object } from '../domain/types';
import { StorageError } from '../store';
import type {ImpressionBasis} from './broadcast-delivery';
import { withBroadcastDelivery, calculatedOrderCpm, orderLineCharges, splitInclusiveBudget } from './metrics';
import { isWorkbookDigitalPlan } from './workbook-digital-plan';

export type OrderWorkflow = 'broadcast' | 'digital';
export type OrderSourceFact = { label: string; value: string | number | null; unit?: string; raw?: string; locator?: string; derived?: boolean };
export type OrderSource = {
  kind: 'historical' | 'broadcast' | 'digital';
  id: string;
  label: string;
  locator?: string;
  url?: string;
  year?: number;
  revision?: string;
  researchRowId?: string;
  facts?: OrderSourceFact[];
};
export type OrderLine = {
  id: string;
  media: 'TV' | 'Radio' | 'Digital';
  marketId: string;
  station: string;
  program: string;
  format: string;
  days: string;
  start: string;
  end: string;
  rate: number | null;
  quantity: number | null;
  amount: number | null;
  feeBasisPoints?: number | null;
  feeBasis?: 'client-budget';
  inclusiveCapCents?: number;
  impressions: number | null;
  impressionBasis?: ImpressionBasis;
  noCharge: boolean;
  notes: string;
  priorFlight?: string;
  weeks?: number | null;
  spotsPerDay?: number | null;
  spotsPerWeek?: number | null;
  spotAssignments?: SpotAssignments;
  negotiation?: {note:string;target:number|null};
  rateApproval?: {recordId:string;originalRate:number;rate:number};
  audience?: number | null;
  cpm?: number | null;
  reportedCpm?: number | null;
  calculatedCpm?: number | null;
  workbook?: {approved?:{amount:number;spots:number;impressions:number|null;schedule:string;impsLabel:string;placement:string;weekly:string};vendor:string;weekly:string;terms:string;fixedCPM:number|null;internalNotes:string;comparison?:string;target?:string;sourceLink?:string;referenceCPM?:string};
  source?: OrderSource;
};
export type OrderDocument = {
  number: string;
  date: string;
  clientName: string;
  vendor: string;
  rep: string;
  buyer: string;
  buyerEmail: string;
  billing: string;
  terms: string;
  start: string;
  end: string;
  notes: string;
  lines: OrderLine[];
};
export type OrderIssue = {
  id: string;
  revision: number;
  issuedAt: string;
  sha256: string;
  bytes: number;
  templateVersion: string;
  number: string;
  storageKey?: string;
  downloaded: boolean;
  sent: boolean;
};
export type OrderSummary = {
  id: string;
  clientId: string;
  year: number;
  marketIds: string[];
  workflow: OrderWorkflow;
  originKey: string | null;
  firmId: string | null;
  repId: string | null;
  revision: number;
  number: string;
  vendor: string;
  media: OrderLine['media'][];
  updatedAt: string;
  currentIssue: OrderIssue | null;
  downloaded: boolean;
  sent: boolean;
};
export type OrderEvent = {
  id: string;
  type: 'saved' | 'finalized' | 'downloaded' | 'sent' | 'sendCorrected';
  revision: number;
  issueId: string | null;
  actorId: string;
  createdAt: string;
  detail: Record<string, unknown>;
};
export type OrderDetail = OrderSummary & {
  document: OrderDocument;
  history: OrderEvent[];
  issues: OrderIssue[];
  seed: Record<string, unknown> | null;
};
export type RegionalOrder = Pick<OrderDetail, keyof OrderSummary | 'document' | 'issues'> & {
  removed: OrderLine[];
};
export const deadlineStatuses = ['Not started', 'In progress', 'Complete', 'Not doing', 'Needs decision'] as const;
export type DeadlineStatus = typeof deadlineStatuses[number];
export type DeadlineStep = 'tv' | 'radio' | 'digital' | 'copy';
export type LegacyOrderReference = { campaignId: string; marketId: string; title?: string };
export type Deadline = {
  id: string;
  calendarId: string;
  revision: number;
  marketId: string;
  step: DeadlineStep;
  dueDate: string;
  statusOverride: DeadlineStatus | null;
  orderIds: string[];
  legacyRefs: LegacyOrderReference[];
  copySentAt: string | null;
  status: DeadlineStatus;
};
export type Calendar = {
  id: string;
  clientId: string;
  year: number;
  name: string;
  revision: number;
  deadlines: Deadline[];
};
export type OrderWorkspace = { calendars: Calendar[]; orders: OrderSummary[] };
export type OrderAction =
  'saveOrder' | 'createRevision' | 'reviseOrder' | 'restoreRevision' | 'finalizeOrder' |
  'recordDownload' | 'recordSend' | 'correctSend' | 'saveCalendar' | 'saveMarketDeadlines' |
  'saveDeadline' | 'recordCopySend';
type OrderResult<Action extends OrderAction> =
  Action extends 'saveCalendar' | 'saveMarketDeadlines' ? Calendar :
  Action extends 'saveDeadline' | 'recordCopySend' ? Deadline : OrderDetail;

const headerFields = {
  number: 100, date: 10, clientName: 250, vendor: 250, rep: 200, buyer: 200, buyerEmail: 254,
  billing: 250, terms: 2000, start: 10, end: 10, notes: 5000,
} as const;
const lineFields = {
  id: 100, marketId: 100, station: 200, program: 300, format: 200, days: 100, start: 10, end: 10, notes: 5000,
} as const;
function cleanText(value: unknown, name: string, limit: number) {
  check(typeof value === 'string' && value.length <= limit, `Enter valid ${name} text up to ${limit} characters.`);
  return value.trim();
}

function optionalDate(date: string, name: string) {
  check(!date || validOrderDate(date), `Enter a valid ${name} date.`);
}
function integer(value: unknown, name: string, maximum: number) {
  if (value === null || value === undefined) return null;
  check(typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= maximum,
    `Enter a nonnegative whole number for ${name}.`);
  return value;
}
function weekCount(value: unknown) {
  if (value === null || value === undefined) return null;
  check(typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 520,
    'Enter a nonnegative week count up to 520.');
  return value;
}
function exactSourceText(value:unknown,name:string,limit:number) {
  check(typeof value==='string' && value.length<=limit,`Enter valid ${name} text up to ${limit} characters.`);
  return value;
}
function cleanSource(value: unknown): OrderSource | undefined {
  if (value === undefined || value === null) return undefined;
  check(object(value), 'Choose a valid source.');
  const { kind } = value;
  check(kind === 'historical' || kind === 'broadcast' || kind === 'digital', 'Choose a valid source type.');
  const id = cleanText(value.id, 'source ID', 250);
  const label = cleanText(value.label, 'source name', 400);
  const locator = cleanText(value.locator ?? '', 'source locator', 600);
  const url = cleanText(value.url ?? '', 'source URL', 2000);
  check(!!id && !!label && (!url || /^https:\/\/[^\s]+$/i.test(url)), 'Choose a valid source reference.');
  const year = integer(value.year, 'source year', 2100);
  check(year === null || year >= 1900, 'Choose a valid source year.');
  const revision=value.revision === undefined ? undefined : cleanText(value.revision,'source revision',200);
  const researchRowId = value.researchRowId === undefined ? undefined : cleanText(value.researchRowId, 'research row ID', 250);
  let facts: OrderSourceFact[] | undefined;
  if (value.facts !== undefined) {
    check(Array.isArray(value.facts) && value.facts.length<=256,'Use up to 256 source fields per placement.');
    facts=value.facts.map((fact:unknown):OrderSourceFact=>{
      check(object(fact),'Enter a valid source field.');
      const label=cleanText(fact.label,'source field label',250);
      check(!!label && (fact.value===null || typeof fact.value==='string' || typeof fact.value==='number' && Number.isFinite(fact.value)),'Enter a valid source field value.');
      if(typeof fact.value==='string')check(fact.value.length<=20000,'Source field text is too long.');
      check(fact.derived===undefined || typeof fact.derived==='boolean','Invalid source calculation flag.');
      return {label,value:fact.value as string|number|null,
        ...(fact.unit!==undefined && {unit:exactSourceText(fact.unit,'source unit',200)}),
        ...(fact.raw!==undefined && {raw:exactSourceText(fact.raw,'source text',20000)}),
        ...(fact.locator!==undefined && {locator:exactSourceText(fact.locator,'source cell',1000)}),
        ...(fact.derived!==undefined && {derived:fact.derived})};
    });
  }
  return { kind, id, label, ...(locator && {locator}), ...(url && {url}), ...(year && {year}),
    ...(revision!==undefined && {revision}),...(researchRowId && { researchRowId }),...(facts!==undefined && {facts}) };
}

export function cleanOrderDocument(raw: unknown, scope: { marketIds: string[]; workflow: OrderWorkflow }): OrderDocument {
  check(object(raw), 'Enter valid order details.');
  const header = Object.fromEntries(Object.entries(headerFields).map(([key, limit]) =>
    [key, cleanText(raw[key] ?? '', key, limit)])) as Omit<OrderDocument, 'lines'>;
  optionalDate(header.date, 'order');
  optionalDate(header.start, 'flight start');
  optionalDate(header.end, 'flight end');
  check(!header.start || !header.end || header.start <= header.end, 'The order flight ends before it starts.');
  check(Array.isArray(raw.lines) && raw.lines.length <= 200, 'Use up to 200 placements per order.');
  const ids = new Set<string>();
  const lines = raw.lines.map((line: unknown): OrderLine => {
    check(object(line), 'Enter valid placement details.');
    const fields = Object.fromEntries(Object.entries(lineFields).map(([key, limit]) =>
      [key, cleanText(line[key] ?? '', key, limit)])) as Pick<OrderLine, keyof typeof lineFields>;
    check(!!fields.id && !ids.has(fields.id), 'Placement IDs must be present and unique.');
    ids.add(fields.id);
    check(scope.marketIds.includes(fields.marketId), 'A placement market must be assigned to the order.');
    const { media } = line;
    check(media === 'TV' || media === 'Radio' || media === 'Digital', 'Choose a placement medium.');
    check(scope.workflow !== 'digital' || media === 'Digital', 'Digital orders can contain only digital placements.');
    optionalDate(fields.start, 'placement start');
    optionalDate(fields.end, 'placement end');
    const start = fields.start || header.start;
    const end = fields.end || header.end;
    check(!start || !end || start <= end, 'A placement ends before it starts.');
    check(line.noCharge === undefined || typeof line.noCharge === 'boolean', 'Choose a valid no-charge value.');
    const rate = integer(line.rate, 'placement rate in cents', 100_000_000_000);
    const quantity = integer(line.quantity, 'placement quantity', 1_000_000_000);
    const amount = integer(line.amount, 'placement amount in cents', 100_000_000_000);
    const feeBasisPoints = integer(line.feeBasisPoints, 'management fee in basis points', 10000);
    const cap=integer(line.inclusiveCapCents,'inclusive budget in cents',100_000_000_000);
    const feeBasis=line.feeBasis;
    check(feeBasis===undefined||feeBasis==='client-budget'&&cap!==null&&feeBasisPoints!==null&&feeBasisPoints>0,
      'A budget-based fee needs a client budget and fee percentage.');
    if(cap!==null) check(media==='Digital' && !line.noCharge && feeBasisPoints!==null &&
      splitInclusiveBudget(cap,feeBasisPoints,feeBasis).base===amount,'Inclusive budget must agree with the net media amount and fee.');
    check(feeBasisPoints === null || media === 'Digital', 'Management fees apply to Digital placements.');
    check(feeBasisPoints === null || (rate === null && quantity === null), 'Enter the net media amount for a Digital management fee.');
    const impressions = integer(line.impressions, 'placement impressions', 1_000_000_000);
    let workbook:OrderLine['workbook'];
    if(line.workbook!==undefined){
      const w=line.workbook;
      check(object(w),'Invalid worksheet details.');
      const weekly=cleanText(w.weekly,'weekly schedule',500);
      const counts=weekly.split(' ').map(Number);
      const matches=weekly&&/^\d{1,6}( \d{1,6})*$/.test(weekly)&&counts.reduce((a,b)=>a+b,0)+(line.spotAssignments?.pending??0)===quantity&&
        (line.weeks==null||(line.spotAssignments?counts.filter(Boolean).length:counts.length)===line.weeks)&&(line.spotsPerWeek==null||counts.every(n=>n===line.spotsPerWeek));
      check(w.fixedCPM===null||typeof w.fixedCPM==='number'&&Number.isFinite(w.fixedCPM)&&w.fixedCPM>0,'Invalid worksheet CPM.');
      const references:Record<string,string>={};
      for(const key of ['comparison','target','referenceCPM','sourceLink']){
        if(w[key]!==undefined)references[key]=cleanText(w[key],key,2000);
      }
      if(references.sourceLink)check(/^https:\/\/(docs\.google\.com|drive\.google\.com|my\.finalforemedia\.com)\//.test(references.sourceLink)||
        references.sourceLink.startsWith('/api/research/files/download?'),'Invalid worksheet reference.');
      let approved:NonNullable<OrderLine['workbook']>['approved'];
      if(w.approved!==undefined){
        const a=w.approved;
        check(object(a),'Invalid approved worksheet row.');
        const amount=integer(a.amount,'approved amount',100_000_000_000);
        const spots=integer(a.spots,'approved spots',1_000_000_000);
        check(amount!==null&&spots!==null,'Missing approved row totals.');
        approved={amount,spots,impressions:integer(a.impressions,'approved impressions',1_000_000_000),
          schedule:exactSourceText(a.schedule,'approved schedule',2000),impsLabel:cleanText(a.impsLabel,'impression status',100),
          placement:cleanText(a.placement,'approved placement',600),weekly:cleanText(a.weekly,'approved weekly spots',500)};
      }
      workbook={...references,...(approved&&{approved}),vendor:cleanText(w.vendor,'vendor',200),weekly:matches?weekly:'',terms:cleanText(w.terms,'pricing terms',2000),
        fixedCPM:w.fixedCPM,internalNotes:exactSourceText(w.internalNotes,'internal notes',5000)};
    }
    const assignments=line.spotAssignments===undefined?undefined:spotAssignmentsSchema.safeParse(line.spotAssignments);
    check(!assignments||assignments.success&&media!=='Digital'&&assignmentCount(assignments.data)===quantity,
      'Broadcast spot assignments must equal the order quantity.');
    let rateApproval:OrderLine['rateApproval'];
    if(line.rateApproval!==undefined){
      const approval=line.rateApproval;
      check(object(approval)&&typeof approval.recordId==='string'&&/^[a-f0-9-]{36}$/i.test(approval.recordId),
        'Invalid rate approval reference.');
      const originalRate=integer(approval.originalRate,'original per-spot rate',100_000_000_000);
      const approvedRate=integer(approval.rate,'approved per-spot rate',100_000_000_000);
      check(originalRate!==null&&approvedRate!==null&&approvedRate===rate&&media!=='Digital','Invalid rate approval.');
      rateApproval={recordId:approval.recordId,originalRate,rate:approvedRate};
    }
    let negotiation:OrderLine['negotiation'];
    if(line.negotiation!==undefined){
      const draft=line.negotiation;
      check(media!=='Digital'&&object(draft),'Invalid broadcast negotiation.');
      const target=integer(draft.target,'proposed rate',100_000_000_000);
      check(target===null||target>0,'Enter a positive proposed rate.');
      negotiation={note:exactSourceText(draft.note,'negotiation note',5000),target};
    }
    let impressionBasis:ImpressionBasis|undefined;
    if(line.impressionBasis!=null){
      const basis=line.impressionBasis;
      check(media!=='Digital'&&object(basis),'Invalid broadcast audience basis.');
      const total=integer(basis.impressions,'basis impressions',1_000_000_000);
      const spots=integer(basis.spots,'basis spots',1_000_000_000);
      check(total!==null&&total>0&&spots!==null&&spots>0,'Invalid impression basis.');
      impressionBasis={impressions:total,spots};
    }
    const source = cleanSource(line.source);
    const placement = {
      ...fields,...(impressionBasis&&{impressionBasis}),...(workbook&&{workbook}), media, rate, quantity, amount, impressions, noCharge: line.noCharge === true,
      ...(line.feeBasisPoints !== undefined && {feeBasisPoints}),
      ...(feeBasis!==undefined && {feeBasis}),
      ...(cap!==null && {inclusiveCapCents:cap}),
      ...(line.priorFlight !== undefined && {priorFlight: cleanText(line.priorFlight, 'prior flight', 200)}),
      ...(line.weeks !== undefined && {weeks: weekCount(line.weeks)}),
      ...(line.spotsPerDay !== undefined && {spotsPerDay: integer(line.spotsPerDay, 'spots per day', 10000)}),
      ...(line.spotsPerWeek !== undefined && {spotsPerWeek: integer(line.spotsPerWeek, 'spots per week', 100000)}),
      ...(assignments?.success && {spotAssignments:assignments.data}),
      ...(rateApproval && {rateApproval}),
      ...(negotiation && {negotiation}),
      ...(line.audience !== undefined && {audience: integer(line.audience, 'audience', 1_000_000_000)}),
      ...(line.cpm !== undefined && {cpm: integer(line.cpm, 'CPM in cents', 100_000_000_000)}),
      ...(line.reportedCpm !== undefined && {reportedCpm: integer(line.reportedCpm, 'reported CPM in cents', 100_000_000_000)}),
      ...(line.calculatedCpm !== undefined && {calculatedCpm: integer(line.calculatedCpm, 'calculated CPM in cents', 100_000_000_000)}),
      ...(source && {source})
    };
    if (line.calculatedCpm !== undefined) placement.calculatedCpm=calculatedOrderCpm(placement);
    check((orderLineAmount(placement) ?? 0) <= 100_000_000_000, 'Placement amount exceeds the supported maximum.');
    return placement;
  });
  return { ...header, lines };
}

export function orderLineAmount(line: OrderLine) {
  return orderLineCharges(line).due;
}
export function orderTotal(document: OrderDocument) {
  return document.lines.reduce((total, line) => total + (orderLineAmount(line) ?? 0), 0);
}
export function clientContentProblems(document:OrderDocument) {
  const problems:string[]=[];
  if(!document.clientName.trim())problems.push('Enter the client name.');
  if(!document.terms.trim())problems.push('Enter payment terms in Order details.');
  if(!document.lines.length)problems.push('Add at least one placement.');
  document.lines.forEach((line,index)=>{
    const name=[line.station,line.program].filter(Boolean).join(' · ')||'Line '+(index+1);
    // Client copies retain reviewed worksheet pricing and its original booking status.
    // A planning allocation alone is insufficient even for a client copy.
    if(isWorkbookDigitalPlan(line))problems.push(name+' needs verified booking terms before issuing.');
    if(line.source?.id.startsWith('workbook-draft:')&&(!line.workbook?.terms.trim()||!line.source.locator))
      problems.push(name+' needs worksheet pricing terms and a source row.');
    if(!line.program&&!line.station)problems.push(name+' needs a station or placement name.');
    if(!(line.start||document.start)||!(line.end||document.end))problems.push(name+' needs flight dates.');
    if(orderLineAmount(line)===null)problems.push(name+' needs a price or a no-charge designation.');
  });
  return problems;
}
export function validateOrderForIssue(document: OrderDocument, clientOrder = false) {
  check(!clientOrder || !/^DRAFT-27-[A-F0-9]{8}$/i.test(document.number.trim()), 'Replace the draft reference with the final order number before issuing.');
  check(!!document.number && !!document.date && !!document.clientName && (clientOrder || !!document.vendor),
    clientOrder ? 'Enter an order number, order date, and client before finalizing.' :
      'Enter an order number, order date, client, and vendor before finalizing.');
  if(clientOrder){
    const problems=clientContentProblems(document);
    check(!problems.length,problems.join(' '));
    return;
  }
  check(!!document.buyer && /^\S+@\S+\.\S+$/.test(document.buyerEmail) && !!document.billing && !!document.terms,
    'Enter buyer and billing contacts and the order terms before finalizing.');
  check(document.lines.length > 0, 'Add at least one placement before finalizing.');
  for (const line of document.lines) {
    check(!line.source?.id.startsWith('workbook-draft:'), 'Replace the workbook draft with verified booking terms before issuing.');
    check(!isWorkbookDigitalPlan(line), 'Replace the workbook planning allocation with verified booking terms before issuing.');
    check(!!line.program || !!line.station, 'Enter a station or placement name on every line.');
    check(!!(line.start || document.start) && !!(line.end || document.end), 'Enter flight dates for every placement.');
    check(orderLineAmount(line) !== null, 'Price every placement or mark it no charge before finalizing.');
  }
}
function rpcFailure(error: {code?: string; message: string}): never {
  if (['PT409', '40001', '23505'].includes(error.code ?? '')) {
    throw new Conflict('This record changed in another window. Reload before saving.');
  }
  if (error.code === 'PT404') throw new AccessError('This order or deadline is unavailable.', 404);
  if (error.code === '42501') throw new AccessError('You do not have access to Orders.', 403);
  if (error.code === 'PT400') throw new InputError(error.message);
  if (error.code === '22P02' || error.code === '22007' || error.code === '22008' || error.code === '23514') {
    throw new InputError('Enter valid order or calendar details.');
  }
  throw new StorageError('Orders storage is unavailable. Try again.');
}

// Project delivery on the current working copy only. Issued snapshots remain immutable.
function currentDelivery<T extends {document:OrderDocument}>(order:T|null):T|null{
  return order?{...order,document:{...order.document,lines:order.document.lines.map(withBroadcastDelivery)}}:null;
}

export function orderStore(db: Pick<SupabaseClient, 'rpc'>) {
  async function rpc<Result>(name: string, parameters: Record<string, unknown>): Promise<Result> {
    const {data, error} = await db.rpc(name, parameters);
    if (error) rpcFailure(error);
    return data as Result;
  }
  // The regional editor consumes the current document and issue summaries.
  // Keep full event snapshots out of both sides of its revision and PDF calls.
  function regionalCommand(actorId:string, action:'saveOrder'|'createRevision'|'finalizeOrder'|'recordDownload'|'recordSend', input:Record<string, unknown>) {
    return rpc<RegionalOrder>('ff_orders_command', {
      p_actor_id:actorId, p_action:action, p_input:input, p_regional:true,
    });
  }
  return {
    regionalCommand,
    readWorkspace(clientId: string, year: number) {
      return rpc<OrderWorkspace>('ff_orders_workspace', { p_client_id: clientId, p_year: year });
    },
    readOrder(id: string) {
      return rpc<OrderDetail | null>('ff_orders_detail', { p_id: id }).then(currentDelivery);
    },
    readRegionalOrder(id: string) {
      return rpc<RegionalOrder | null>('ff_orders_regional_detail', { p_id: id }).then(currentDelivery);
    },
    readCalendar(id: string) {
      return rpc<Calendar | null>('ff_order_calendar_detail', { p_id: id });
    },
    command<Action extends OrderAction>(actorId: string, action: Action, input: Record<string, unknown>) {
      return rpc<OrderResult<Action>>('ff_orders_command', { p_actor_id: actorId, p_action: action, p_input: input });
    },
    saveRegionalOrder(actorId: string, input: {
      operationId: string; id: string; expectedRevision: number; document: OrderDocument;
    }) {
      return regionalCommand(actorId,'saveOrder',input);
    },
  };
}

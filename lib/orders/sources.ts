import { CHANNEL_CATALOG, MARKETS, TEMPLATE } from '../domain/catalogs';
import {hasTieredRates} from './quote-flight';
import { channelPlan } from '../domain/campaigns';
import type { Directory } from '../domain/directory';
import { InputError } from '../domain/types';
import { cellText, measurementValue, radioFields, type Entry, type ViewQuery, type WorkbookView } from '../broadcast/view';
import { calculateRadioCpm, type CellValue, type SheetName } from '../broadcast/workbook';
import { StorageError } from '../store';
import marketLinks from '../../data/research-market-links.json';
import assignmentEvidence from '../../data/research-assignment-seed.json';
import { type ArchiveFile, type ArchiveLine, type ArchiveRecord, type ArchiveReferenceRole, type OrderArchive, type SourceRef } from './archive-source';
import { marketOrderKey } from './market-order';
import { orderLineCharges, calculatedOrderCpm } from './metrics';
import { quotedOrderFlight, radioQuoteFlight, validOrderDate } from './dates';
import { submittedRadioGenre } from './radio-display';
import { krdoEstimate, krdoScope } from './krdo-audience';
import { isResearchSelected, type ResearchSelection } from './research-selection';
import type {VerifiedInput} from './verified-inputs';
import type { OrderDocument, OrderLine, OrderSource, OrderSourceFact, OrderWorkflow } from './store';

export { loadOrderArchive, type OrderArchive, type SourceRef } from './archive-source';

type Media = OrderLine['media'];
type Scope = { clientId: string; year: number };
type ArchiveQuery = {
  clientId: string; year?: number; marketId?: string; media?: string; q?: string; page?: number;
  rep?: string; firm?: string; workflow?: string; sort?: string;
};
export type ResearchQuery = Scope & {
  marketId: string; workflow: OrderWorkflow; sheet: string; page?: number; q?: string;
  rep?: string; firm?: string; primary?: string; secondary?: string; sort?: string;
  allocation?: number | null;
  quotesOnly?: boolean;
  campaignFlight?: Pick<OrderDocument,'start'|'end'> & {campaignId?:string};
  includeMarketCoverage?: boolean;
  quoteFilters?: { station: string; exact?: number; low?: number; high?: number };
  selection?: ResearchSelection;
  shortlist?: { mode: 'shortlisted' | 'unshortlisted'; ids: ReadonlySet<string> };
};
export type DigitalDraftValues = Pick<OrderLine, 'amount' | 'impressions' | 'cpm'>;
export type ResearchRow = {
  id: string; marketId: string; market: string; program: string; firm: string; rep: string;
  cells: CellValue[]; source: SourceRef | null; line: OrderLine | null;
  stationFormat?: string;
  radioDisplayGenre?: string;
  digitalDraftValues?: DigitalDraftValues;
  periods?: { label: string; line: OrderLine; source: SourceRef }[];
};

export type OrderOpportunity = Scope & {
  key: string; workflow: OrderWorkflow; marketId: string; marketIds: string[]; title: string;
  firmId: string | null; repId: string | null; firm: string; rep: string; media: Media[];
  archiveId: string | null; seedAvailable: boolean; basis: string[];
};

const digitalSeeds = new Set(['23', '18', '218', '228', '220', '200']);
const digitalVendorOriginals = new Set(['24', '19', '217', '221', '201']);
const normalize = (text: string) => text.trim().toLowerCase();
const names = new Map<string, string[]>();
for (const market of Object.values(MARKETS)) {
  const name = normalize(market.name);
  names.set(name, [...(names.get(name) ?? []), market.id]);
}
const reviewedNames = new Map(marketLinks.filter(item => item.marketId && !item.needsLink)
  .map(item => [normalize(item.label), item.marketId!]));
const displayMarket = (id: string) => String(MARKETS[id]?.name ?? id);
const marketAliases: Record<string, string> = {
  'ft. smith-fayetteville-springdale-rogers': 'epic3-arkansas-nwa',
  'ft. smith-fay-sprngdl-rgrs': 'epic3-arkansas-nwa',
  'fayetteville, ar': 'epic3-arkansas-nwa',
  'denver-boulder': 'epic3-denver', 'chicago': 'epic3-chicagoland',
  'cedar rapids-waterloo-dubuque': 'epic3-iowa-city-cedar-rapids',
  'davenport-rock island-moline': 'epic3-davenport', 'milwaukee': 'epic3-milwaukee-racine-kenosha',
  'salt lake city': 'epic3-salt-lake-ogden', 'lincoln-hastings-kearney': 'epic3-lincoln',
  'dallas-ft. worth': 'epic3-dallas-fort-worth-weatherford', 'green bay-appleton': 'epic3-green-bay-appleton',
  'fresno-visalia': 'epic3-hill-fresno-ca', 'lexington': 'epic3-hill-lexington-ky',
  'tampa-st. petersburg': 'epic3-hill-tampa', 'minneapolis-st.paul': 'steve-minneapolis',
};
export function marketIdsFor(label: string) {
  if (Object.hasOwn(MARKETS, label)) return [label];
  const normalized = normalize(label);
  const reviewed = reviewedNames.get(normalized);
  if (reviewed) return [reviewed];
  const alias = Object.hasOwn(marketAliases, normalized) ? marketAliases[normalized] : undefined;
  return alias ? [alias] : names.get(normalized) ?? [];
}
function marketIdFor(label: string) {
  const matches = marketIdsFor(label);
  return matches.length === 1 ? matches[0] : undefined;
}

function selectedClient(directory: Directory, clientId: string) {
  const client = directory.clients.find(candidate => candidate.id === clientId);
  if (!client) throw new InputError('Choose a client from Clients.');
  return client;
}
function selectedMarket(directory: Directory, clientId: string, marketId: string) {
  const client = selectedClient(directory, clientId);
  if (!client.marketIds.includes(marketId) || !Object.hasOwn(MARKETS, marketId)) {
    throw new InputError('Choose a market assigned to this client.');
  }
  return client;
}

function number(value: string | number | null | undefined) {
  const text = String(value ?? '').replace(/[$,]/g, '').trim();
  return /^\d+(\.\d+)?$/.test(text) && Number.isFinite(Number(text)) ? Number(text) : null;
}
function cents(value: string | number | null | undefined) {
  const amount = number(value);
  return amount === null ? null : Math.round((amount + Number.EPSILON) * 100);
}
function count(value: string | number | null | undefined) {
  const parsed = number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
function medium(value: string): Media | null {
  if (value === 'TV' || value === 'broadcast-tv') return 'TV';
  if (value === 'Radio' || value === 'broadcast-radio') return 'Radio';
  return value === 'Digital' || value === 'digital' ? 'Digital' : null;
}
const mediaArray = (items: string[]) => [...new Set(items.map(medium).filter((value): value is Media => value !== null))];
const knownDigital = (order: ArchiveRecord) => digitalSeeds.has(order.source) || digitalVendorOriginals.has(order.source);
const workflowFor = (order: ArchiveRecord) => knownDigital(order) ? 'digital' as const : 'broadcast' as const;
const orderMarket = (archive: OrderArchive, label: string) => marketIdFor(label) ?? archive.marketIds[label];
const archiveTitle = (order: ArchiveRecord) => order.source === '200' ? 'EPIC3 Weather V6' :
  digitalSeeds.has(order.source) ? order.market.split(',')[0] + ' digital' : order.name;

function sourceRef(file: ArchiveFile, shareable = true): SourceRef {
  return {
    kind: ['Signed order','Signed publisher plan'].includes(file.kind) ? 'signed-order' : 'historical-order',
    id: file.id, title: file.name, ...(shareable && {url: file.url}), version: file.revision, signedOn: file.signedOn,
  };
}
function lineSource(ref: SourceRef, year: number): OrderSource {
  const kind = ref.kind === 'digital-catalog' ? 'digital' : ref.kind === 'broadcast-research' ? 'broadcast' : 'historical';
  return { kind, id: ref.id, label: ref.title, year, ...(ref.version && {revision:ref.version}),
    ...(ref.url && { url: ref.url }),
    ...((ref.locator || ref.priorFlight) && { locator: [ref.locator, ref.priorFlight && 'Prior flight ' + ref.priorFlight].filter(Boolean).join(' · ') }),
  };
}

function researchFacts(labels: {label:string}[], cells: CellValue[], groups?:{label:string;span:number}[]): OrderSourceFact[] {
  const bands=groups?.flatMap(group=>Array(group.span).fill(group.label))??[];
  return labels.map(({label},index)=>{
    if(bands[index] && labels.filter(item=>item.label===label).length>1) label=bands[index]+' '+label;
    const cell=cells[index];
    if (cell!==null && typeof cell==='object') return {label,value:cell.value,unit:cell.unit,raw:cell.raw,locator:cell.locator,
      ...('derived' in cell && typeof cell.derived==='boolean' ? {derived:cell.derived} : {})};
    return {label,value:cell??null};
  });
}
function historicalFacts(line: ArchiveLine): OrderSourceFact[] {
  const labels:Record<string,string>={row:'Source row',tab:'Source tab',flight:'Prior flight',days:'Run days',weeks:'Weeks',
    amount:'Source amount',impressions:'Impressions',kind:'Source type',note:'Notes',area:'Area',client:'Client',medium:'Medium',
    station:'Station',placement:'Placement / program',description:'Description',fmt:'Format',net:'Net media',fee:'Fee',rate:'Spot rate',
    spots:'Spots',weekly:'Spots per week',perDay:'Spots per day',aud:'Audience (000s)',cpm:'Reported CPM',context:'Context',target:'Target market'};
  return Object.entries(line).map(([key,value])=>({label:labels[key]??key,value:value??null,
    ...(key==='aud' ? {unit:'thousands'} : {}),...(typeof value==='string' ? {raw:value} : {})}));
}

function sourceMatchesClient(label: string, clientId: string, owned: string[]) {
  const name = normalize(label);
  if (name.includes('epic3')) return clientId === 'epic3';
  return name.includes('steve') && owned.includes('steve-minneapolis');
}
function archiveScope(archive: OrderArchive, record: ArchiveRecord, clientId: string, owned: string[]) {
  const sourceMarket = orderMarket(archive, record.market);
  const referenceMarkets = record.targets.map(target => orderMarket(archive, target));
  const matchesClient = (lineClient = '') => sourceMatchesClient(lineClient || record.client, clientId, owned);
  const declared = matchesClient();
  const lines = record.lines.flatMap((line, index) => {
    const marketId = line.target ? orderMarket(archive, line.target) : sourceMarket;
    if (!marketId || !owned.includes(marketId) || !matchesClient(line.client)) return [];
    return [{ line, index, marketId }];
  });
  const marketIds = [...new Set([...lines.map(line => line.marketId),
    ...(declared ? [sourceMarket, ...referenceMarkets].filter(id => id && owned.includes(id)) : [])])];
  return { marketIds, lines, entire: declared && lines.length === record.lines.length &&
    referenceMarkets.every(id => owned.includes(id)),
    sharedAcrossClients: !declared || record.lines.some(line => !matchesClient(line.client)) };
}

function canSeed(archive: OrderArchive, record: ArchiveRecord, scope: ReturnType<typeof archiveScope>) {
  if (!scope.entire || !scope.marketIds.length || record.signed !== record.source ||
      archive.files[record.source].kind !== 'Signed order' ||
      !(digitalSeeds.has(record.source) || !knownDigital(record) && record.type === 'Vendor order' && scope.marketIds.length === 1)) return false;
  const paid = scope.lines.filter(({line}) => line.kind === 'Placement' && line.context !== 'Trade');
  const amount = cents(record.amount);
  return !!paid.length && amount !== null && paid.every(({line}) => !!medium(line.medium) &&
    (cents(line.amount) !== null || /bonus/i.test(line.placement))) &&
    paid.reduce((total, {line}) => total + (cents(line.amount) ?? 0), 0) === amount;
}

function archivePlacement(ref: SourceRef, archive: OrderArchive, order: ArchiveRecord,
    {line, marketId, index}: ReturnType<typeof archiveScope>['lines'][number]) {
  const source = { ...ref, locator: line.tab + ' · row ' + line.row, priorFlight: line.flight, orderNumber: order.ref };
  return {
    id: order.id + '-' + line.row + '-' + index, marketId, market: displayMarket(marketId), media: line.medium,
    station: line.station, program: line.placement, format: line.fmt, days: line.days, flight: line.flight,
    rate: cents(line.rate), quantity: count(line.spots), amount: cents(line.amount), impressions: count(line.impressions),
    impressionsText: line.impressions, kind: line.kind, notes: [line.description, line.note, line.context].filter(Boolean).join(' · '),
    source, weeks: line.weeks, spotsPerDay: line.perDay ?? '', spotsPerWeek: line.weekly ?? '',
    audience: line.aud ?? '', cpm: line.cpm ?? '', netMedia: cents(line.net), fee: line.fee ?? '', area: line.area,
    referenceYear: archive.year, facts:historicalFacts(line),
  };
}
type ArchivePlacement = ReturnType<typeof archivePlacement>;

function draftPlacement(item: ArchivePlacement): OrderLine | null {
  const media = medium(item.media);
  if (!media || item.kind !== 'Placement') return null;
  // Keep the prior flight on the source. A new issue needs an explicitly selected flight.
  const amount = item.rate !== null && item.quantity !== null && item.rate * item.quantity === item.amount
    ? null : item.amount;
  const audienceInThousands = number(item.audience);
  return { id: 'archive-' + item.id, marketId: item.marketId, media, station: item.station, program: item.program,
    format: item.format, days: item.days, start: '', end: '', rate: item.rate, quantity: item.quantity, amount,
    impressions: item.impressions, noCharge: item.amount === null && /bonus/i.test(item.program),
    notes: [item.notes, item.impressionsText === 'TBD' ? 'Prior impressions TBD' : ''].filter(Boolean).join(' · '),
    priorFlight: item.flight, weeks: number(item.weeks),
    spotsPerDay: count(item.spotsPerDay.replace(/(?: spots?)? per day$/i, '')),
    spotsPerWeek: count(item.spotsPerWeek),
    audience: audienceInThousands === null ? null : Math.round(audienceInThousands * 1000), cpm: cents(item.cpm),
    reportedCpm:cents(item.cpm),
    calculatedCpm:calculatedOrderCpm({rate:item.rate,quantity:item.quantity,amount:item.amount,impressions:item.impressions,
      audience:audienceInThousands===null?null:Math.round(audienceInThousands*1000),noCharge:false}),
    source: {...lineSource(item.source,item.referenceYear),facts:item.facts},
  };
}

function paginate<T>(rows: T[], requested?: number, size = 30) {
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const page = Number.isSafeInteger(requested) && requested! > 0 ? Math.min(requested!, pageCount) : 1;
  return { rows: rows.slice((page - 1) * size, page * size), total: rows.length, page, pageCount };
}
const contains = (haystack: (string | number | undefined)[], query?: string) => !query ||
  normalize(haystack.filter(value => value !== undefined).join(' ')).includes(normalize(query));

export function searchOrderArchive(archive: OrderArchive | null, directory: Directory, query: ArchiveQuery) {
  const client = query.marketId ? selectedMarket(directory, query.clientId, query.marketId) : selectedClient(directory, query.clientId);
  const records: (ArchiveRecord & { referenceRole?: ArchiveReferenceRole })[] = archive
    ? [...archive.orders, ...(archive.references ?? [])] : [];
  const orders = !archive || query.year !== undefined && query.year !== archive.year ? [] : records.flatMap(record => {
    const scope = archiveScope(archive, record, query.clientId, client.marketIds);
    if (!scope.marketIds.length || query.marketId && !scope.marketIds.includes(query.marketId)) return [];
    const file = archive.files[record.source], workflow = workflowFor(record);
    if (query.workflow && query.workflow !== workflow ||
        query.rep && normalize(file.rep) !== normalize(query.rep) ||
        query.firm && normalize(file.firm) !== normalize(query.firm)) return [];
    const scoped = scope.lines.filter(({line, marketId}) => (!query.marketId || marketId === query.marketId) &&
      (!query.media || query.media === 'all' || normalize(line.medium) === normalize(query.media)));
    const media = mediaArray(scoped.map(({line}) => line.medium));
    if (query.media && query.media !== 'all' && !scoped.length ||
        !contains([record.name, record.ref, record.market, file.rep, file.firm,
          ...scoped.flatMap(({line}) => [line.station, line.placement])], query.q)) return [];
    const latest = sourceRef(file, !scope.sharedAcrossClients);
    return [{
      id: record.id, title: archiveTitle(record), orderNumber: record.ref, orderDate: record.issued,
      clientId: query.clientId, year: archive.year, marketIds: scope.marketIds, market: record.market,
      workflow, media, firm: file.firm, rep: file.rep, amount: scope.entire ? cents(record.amount) : null,
      amountBasis: scope.entire ? record.basis : '', impressions: scope.entire ? count(record.imps) : null,
      referenceRole: record.referenceRole, note: scope.sharedAcrossClients ? 'Only the placements assigned to this client are shown.' : record.note,
      lines: scoped.map(line => archivePlacement(latest, archive, record, line)),
      latest, signed: record.signed ? sourceRef(archive.files[record.signed], !scope.sharedAcrossClients) : null,
      related: scope.sharedAcrossClients ? [] : record.related.map(id => sourceRef(archive.files[id])),
      seedAvailable: !record.referenceRole && canSeed(archive, record, scope), billing: scope.entire ? archive.billing?.[record.id] ?? null : null,
    }];
  });
  if (query.sort === 'amount') orders.sort((a, b) => (b.amount ?? -1) - (a.amount ?? -1));
  else if (query.sort === 'title') orders.sort((a, b) => a.title.localeCompare(b.title));
  const {rows, ...page} = paginate(orders, query.page, 20);
  return {orders: rows, ...page, availability: archive ? 'available' as const : 'unconfigured' as const };
}

const firmAliases: Record<string, string> = {
  'iheart': 'iheartmedia', 'iheart radio': 'iheartmedia', 'gray tv': 'gray',
  'cbs corp.': 'cbs corp', 'fox corp.': 'fox corp',
};
const normalizedFirm = (firm: string) => firmAliases[normalize(firm)] ?? normalize(firm);

export type BroadcastHistoryMedia = 'TV' | 'Radio';

type HistoryVendor = {
  name: string;
  reps: string[];
  sources: SourceRef[];
  lines: (ArchivePlacement & { trade: boolean })[];
};

const stationKey = (station: string) => station.trim().toUpperCase().match(/^[KW][A-Z]{2,4}(?=[^A-Z]|$)/)?.[0]
  ?? normalize(station);
const distinctSources = (sources: SourceRef[]) => [...new Map(sources.map(source => [source.id, source])).values()];

export function marketBroadcastHistory(archive: OrderArchive | null, directory: Directory,
    query: Scope & { marketId: string; media: BroadcastHistoryMedia }) {
  const client = selectedMarket(directory, query.clientId, query.marketId);
  const groups = new Map<string, HistoryVendor>();
  const empty = { year: query.year, purchaseOrders: [] as SourceRef[], vendors: [] as HistoryVendor[],
    amount: null as number | null, tradeAmount: null as number | null, unpricedCount: 0 };
  if (!archive) return { ...empty, availability: 'unconfigured' as const };
  if (archive.year !== query.year) return { ...empty, availability: 'available' as const };

  const records = archive.orders.flatMap(order => {
    if (workflowFor(order) !== 'broadcast') return [];
    const isPurchaseOrder = order.type === 'Market purchase order' || order.type === 'Shared purchase order';
    if (!isPurchaseOrder && order.type !== 'Vendor order') return [];
    const scope = archiveScope(archive, order, query.clientId, client.marketIds);
    const lines = scope.lines.filter(({line, marketId}) => marketId === query.marketId &&
      medium(line.medium) === query.media && line.kind === 'Placement');
    if (!lines.length) return [];
    const file = archive.files[order.source];
    const source = sourceRef(file, !scope.sharedAcrossClients);
    const documents = distinctSources([...(order.signed ? [sourceRef(archive.files[order.signed], !scope.sharedAcrossClients)] : []), source]);
    return [{ order, file, source, documents, lines, isPurchaseOrder }];
  });
  const purchaseOrders = records.filter(record => record.isPurchaseOrder);
  const vendorOrders = records.filter(record => !record.isPurchaseOrder);
  const vendorByStation = new Map<string, typeof vendorOrders>();
  for (const vendor of vendorOrders) {
    for (const station of new Set(vendor.lines.map(({line}) => stationKey(line.station)).filter(Boolean))) {
      const matching = vendorByStation.get(station) ?? [];
      matching.push(vendor);
      vendorByStation.set(station, matching);
    }
  }
  const coveredStations = new Set<string>();
  const addPlacement = (record: typeof records[number], line: typeof records[number]['lines'][number], copies: typeof vendorOrders) => {
    const vendors = new Set(copies.map(copy => normalizedFirm(copy.file.firm)).filter(Boolean));
    const firm = vendors.size === 1 ? (copies.find(copy => copy.file.firm.trim())?.file.firm.trim() ?? '') : '';
    const key = normalizedFirm(firm);
    const group = groups.get(key) ?? { name: firm || 'Vendor not recorded', reps: [], sources: [], lines: [] };
    const attributed = copies.filter(copy => firm && normalizedFirm(copy.file.firm) === key);
    group.reps = [...new Set([...group.reps, ...attributed.map(copy => copy.file.rep.trim()).filter(Boolean)])];
    group.sources = distinctSources([...group.sources, ...copies.flatMap(copy => copy.documents)]);
    group.lines.push({ ...archivePlacement(record.source, archive, record.order, line), trade: normalize(line.line.context) === 'trade' });
    groups.set(key, group);
  };

  for (const record of purchaseOrders) for (const line of record.lines) {
    const station = stationKey(line.line.station);
    if (station) coveredStations.add(station);
    const copies = vendorByStation.get(station) ?? [];
    const matchingRef = copies.filter(copy => record.order.ref && normalize(copy.order.ref) === normalize(record.order.ref));
    addPlacement(record, line, matchingRef.length ? matchingRef : copies);
  }
  // The client PO is the amount of record for covered stations. Their vendor copies
  // are supporting documents. A station missing from the PO can use its original.
  for (const record of vendorOrders) for (const line of record.lines) {
    if (!coveredStations.has(stationKey(line.line.station))) addPlacement(record, line, [record]);
  }

  const vendors = [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
  const lines = vendors.flatMap(vendor => vendor.lines);
  const priced = lines.filter(line => !line.trade && line.amount !== null);
  const trades = lines.filter(line => line.trade && line.amount !== null);
  return { year: archive.year, availability: 'available' as const, vendors,
    purchaseOrders: distinctSources(purchaseOrders.flatMap(record => record.documents.map(document => ({
      ...document, orderNumber: record.order.ref,
    })))),
    amount: priced.length ? priced.reduce((sum, line) => sum + (line.amount ?? 0), 0) : null,
    tradeAmount: trades.length ? trades.reduce((sum, line) => sum + (line.amount ?? 0), 0) : null,
    unpricedCount: lines.filter(line => !line.trade && line.amount === null).length,
  };
}

export type MarketBroadcastHistory = ReturnType<typeof marketBroadcastHistory>;

export function orderOpportunities(archive: OrderArchive | null, directory: Directory, scope: Scope & { marketWide?: boolean }): OrderOpportunity[] {
  const client = selectedClient(directory, scope.clientId);
  const opportunities = new Map<string, OrderOpportunity>();
  const activeFirms = directory.firms.filter(firm => firm.active);
  const activeReps = directory.reps.filter(rep => rep.active);
  const owned = client.marketIds.filter((id: string) => Object.hasOwn(MARKETS, id));
  function add(marketIds: string[], media: Media[], firmName: string, repName: string, basis: string,
    archiveId: string | null = null, seedAvailable = false, title?: string, workflow: OrderWorkflow = 'broadcast') {
    const [marketId] = marketIds;
    if (!marketId || !marketIds.every(id => owned.includes(id))) return;
    const firm = activeFirms.find(candidate => normalizedFirm(candidate.name) === normalizedFirm(firmName));
    const rep = firm && activeReps.find(candidate => candidate.firmId === firm.id && normalize(candidate.name) === normalize(repName));
    const key = workflow + '|' + scope.clientId + '|' + scope.year + '|' + (
      workflow === 'digital' && marketIds.length === 1 ? marketId : archiveId ? 'archive|' + archiveId :
        [marketId, firm?.id || normalizedFirm(firmName), rep?.id || normalize(repName)].join('|')
    );
    const previous = opportunities.get(key);
    if (previous) {
      previous.media = [...new Set([...previous.media, ...media])];
      if (!previous.basis.includes(basis)) previous.basis.push(basis);
      return;
    }
    opportunities.set(key, { ...scope, key, workflow, marketId, marketIds, title: title || [repName, firmName].filter(Boolean).join(' · ') || displayMarket(marketId),
      firmId: firm?.id ?? null, repId: rep?.id ?? null, firm: firm?.name ?? firmName, rep: rep?.name ?? repName,
      media, archiveId, seedAvailable, basis: [basis],
    });
  }
  for (const rep of activeReps) {
    const firm = activeFirms.find(candidate => candidate.id === rep.firmId);
    if (!firm) continue;
    for (const item of rep.coverage ?? []) {
      const station = directory.stations.find(candidate => candidate.id === item.stationId && candidate.active);
      const market = marketIdFor(item.market || station?.market || '');
      const media = medium(item.mediaType);
      if (market && media && media !== 'Digital') add([market], [media], firm.name, rep.name, 'Directory contact');
    }
    for (const assignment of assignmentEvidence) {
      if (assignment.status !== 'confirmed' || assignment.sourceInactive || assignment.repId !== rep.id ||
          assignment.firmId !== firm.id || normalize(assignment.email) !== normalize(rep.email)) continue;
      const media = mediaArray((rep.coverage ?? []).map((item: {mediaType: string}) => item.mediaType)).filter(value => value !== 'Digital');
      if (media.length) for (const market of assignment.marketIds) add([market], media, firm.name, rep.name, 'Confirmed coverage');
    }
  }
  if (archive?.coverageYear === scope.year) for (const item of archive.coverage) {
    if (item.clientId !== scope.clientId) continue;
    const firm = activeFirms.find(candidate => normalizedFirm(candidate.name) === normalizedFirm(item.firm));
    const rep = firm && activeReps.find(candidate => candidate.firmId === firm.id && normalize(candidate.name) === normalize(item.rep));
    const media = mediaArray(item.media).filter(value => value !== 'Digital');
    if (rep && firm && media.length) for (const label of item.evidence) add([item.marketId], media, firm.name, rep.name, label);
  }
  if (archive) for (const record of archive.orders) {
    if (workflowFor(record) === 'digital' ? !digitalSeeds.has(record.source) : record.type !== 'Vendor order') continue;
    const historical = archiveScope(archive, record, scope.clientId, owned);
    if (!historical.entire || !historical.marketIds.length || scope.year <= archive.year) continue;
    const file = archive.files[record.source];
    const workflow = workflowFor(record), seedAvailable = canSeed(archive, record, historical);
    if (workflow === 'digital' && !seedAvailable) continue;
    add(historical.marketIds, mediaArray(historical.lines.map(item => item.line.medium)),
      workflow === 'digital' ? '' : file.firm, workflow === 'digital' ? '' : file.rep,
      seedAvailable ? 'Signed ' + archive.year + ' order' : 'Archived ' + archive.year + ' order',
      record.id, seedAvailable, archiveTitle(record), workflow);
  }
  for (const marketId of owned) add([marketId], ['Digital'], '', '', 'Client market', null, false, displayMarket(marketId) + ' digital', 'digital');
  for (const station of directory.stations) {
    if (!station.active) continue;
    const market = marketIdFor(station.market), media = medium(station.mediaType);
    const firm = activeFirms.find(candidate => candidate.id === (station.repFirmId || station.ownerFirmId));
    if (market && media && media !== 'Digital' && firm &&
        ![...opportunities.values()].some(item => item.marketId === market && item.firmId === firm.id && item.media.includes(media))) {
      add([market], [media], firm.name, '', 'Station directory');
    }
  }
  const choices = scope.marketWide ? [
    ...owned.map((marketId: string): OrderOpportunity => {
      const template = archiveOrderSeed(archive, directory, {...scope,archiveId:'',workflow:'broadcast',marketIds:[marketId]});
      const media = mediaArray(template.lines.map(line => line.media));
      return {clientId:scope.clientId,year:scope.year,key:marketOrderKey(scope.clientId,scope.year,marketId),
        workflow:'broadcast',marketId,marketIds:[marketId],title:displayMarket(marketId)+' market order',
        firmId:null,repId:null,firm:'',rep:'',media:[...new Set<Media>([...media,'TV','Radio','Digital'])],archiveId:null,
        seedAvailable:!!template.lines.length,basis:template.lines.length ? [archive!.year+' market order'] : []};
    }),
    ...[...opportunities.values()].filter(item => item.workflow === 'digital'),
  ] : [...opportunities.values()];
  return choices.sort((a, b) =>
    displayMarket(a.marketId).localeCompare(displayMarket(b.marketId)) || a.title.localeCompare(b.title));
}

export function archiveOrderSeed(archive: OrderArchive | null, directory: Directory,
  scope: Scope & { archiveId: string; workflow: OrderWorkflow; marketIds: string[] }) {
  const client = selectedClient(directory, scope.clientId);
  for (const market of scope.marketIds) selectedMarket(directory, scope.clientId, market);
  if (!scope.archiveId && scope.workflow === 'broadcast') {
    if (scope.marketIds.length !== 1) throw new InputError('Choose one market for the combined order template.');
    const marketId = scope.marketIds[0];
    const sample = archive && scope.year > archive.year ? combinedMarketSample(archive, client, marketId) : {lines: [], documents: []};
    const header: Omit<OrderDocument, 'lines'> = {
      number:'',date:'',clientName:client.name,vendor:'',rep:'',buyer:TEMPLATE.contact || '',buyerEmail:TEMPLATE.email || '',
      billing:'',terms:TEMPLATE.terms || '',start:'',end:'',notes:'',
    };
    return {header,lines:sample.lines,source:{year:archive?.year ?? null,marketId,billing:null,documents:sample.documents}};
  }
  const record = archive?.orders.find(order => order.id === String(scope.archiveId));
  if (!archive || !record || scope.year <= archive.year || workflowFor(record) !== scope.workflow) {
    throw new InputError('That signed order is unavailable for this draft.');
  }
  const historical = archiveScope(archive, record, scope.clientId, client.marketIds);
  if (!canSeed(archive, record, historical) || scope.marketIds.length !== historical.marketIds.length ||
      !historical.marketIds.every(id => scope.marketIds.includes(id))) {
    throw new InputError('Choose a signed order for the exact client and market scope.');
  }
  const file = archive.files[record.source];
  const source = { ...sourceRef(file), orderNumber: record.ref, year: archive.year,
    title: file.name, related: record.related.map(id => sourceRef(archive.files[id])),
    billing: archive.billing?.[record.id] ?? null };
  const lines = historical.lines.filter(({line}) => line.context !== 'Trade')
    .map(line => draftPlacement(archivePlacement(sourceRef(file), archive, record, line))).filter(line => line !== null);
  const header: Omit<OrderDocument, 'lines'> = {
    number: '', date: '', clientName: client.name, vendor: record.type.includes('vendor') || record.type === 'Vendor order' ? file.firm : '',
    rep: file.rep, buyer: TEMPLATE.contact || '', buyerEmail: TEMPLATE.email || '', billing: '',
    terms: TEMPLATE.terms || '', start: '', end: '', notes: '',
  };
  return { header, lines, source };
}

function combinedMarketSample(archive: OrderArchive, client: ReturnType<typeof selectedClient>, marketId: string) {
  const rows = archive.orders.flatMap(record => {
    const scope = archiveScope(archive, record, client.id, client.marketIds);
    const file = archive.files[record.source];
    const source = sourceRef(file, !scope.sharedAcrossClients);
    const buyerOrder = record.type === 'Market purchase order' || record.type === 'Shared purchase order';
    return scope.lines.flatMap(item => {
      const line = item.line;
      const channel = medium(line.medium);
      if (item.marketId !== marketId || line.kind !== 'Placement' || !channel) return [];
      const identity = JSON.stringify([line.medium, stationKey(line.station), normalize(line.placement || line.description || ''),
        normalize(line.fmt), normalize(line.days)]);
      const key = record.ref.trim() ? JSON.stringify([normalize(record.ref), identity,
        cents(line.amount), cents(line.rate), count(line.spots), count(line.impressions)]) : null;
      const vendor = { firm: file.firm.trim(), rep: file.rep.trim() };
      return [{ record, item, source, buyerOrder, identity, key, vendor }];
    });
  });
  const purchaseRows = rows.filter(row => row.buyerOrder);
  const vendorRows = rows.filter(row => !row.buyerOrder);
  const copies = new Map<typeof rows[number], typeof rows>();
  const paired = new Set<typeof rows[number]>();
  for (const vendor of vendorRows) {
    const exact = vendor.key ? purchaseRows.filter(buyer => buyer.key === vendor.key &&
      (normalize(buyer.item.line.flight) === normalize(vendor.item.line.flight)
        || overlappingArchiveFlights(buyer.item.line.flight, vendor.item.line.flight))) : [];
    const net = exact.length ? [] : purchaseRows.filter(buyer => {
      if (buyer.identity !== vendor.identity || !buyer.item.line.fee) return false;
      const buyerNet = cents(buyer.item.line.net);
      const buyerGross = cents(buyer.item.line.amount);
      return buyerNet != null && buyerGross != null && buyerGross > buyerNet && buyerNet === cents(vendor.item.line.amount)
        && overlappingArchiveFlights(buyer.item.line.flight, vendor.item.line.flight);
    });
    const matches = exact.length ? exact : net;
    if (matches.length !== 1) continue;
    const buyer = matches[0];
    paired.add(vendor);
    copies.set(buyer, [...(copies.get(buyer) ?? []), vendor]);
  }
  const digitalPurchaseRows = purchaseRows.filter(row => medium(row.item.line.medium) === 'Digital');
  const marketPurchaseRows = digitalPurchaseRows.filter(row => row.record.type === 'Market purchase order' &&
    orderMarket(archive, row.record.market) === marketId);
  const primaryDigital = marketPurchaseRows.length ? marketPurchaseRows : digitalPurchaseRows;
  const supportingDigital = new Set(primaryDigital.flatMap(row => copies.get(row) ?? []));
  const includeRow = (row: typeof rows[number]) => medium(row.item.line.medium) !== 'Digital' ||
    !primaryDigital.length || primaryDigital.includes(row) || supportingDigital.has(row);
  const lines = rows.filter(includeRow).flatMap(row => {
    // The purchase order carries gross cost. A matched vendor copy adds attribution and delivery evidence.
    if (paired.has(row)) return [];
    const {record, item, source, buyerOrder, vendor} = row;
    const evidence = copies.get(row) ?? [];
    const attributions = new Map(evidence.map(copy => copy.vendor).filter(entry => entry.firm || entry.rep)
      .map(entry => [JSON.stringify([normalizedFirm(entry.firm), normalize(entry.rep)]), entry]));
    const assigned = !buyerOrder ? vendor : attributions.size === 1 ? [...attributions.values()][0] : {firm: '', rep: ''};
    const placement = archivePlacement(source, archive, record, item);
    const signedFlights = new Set(evidence.filter(copy => copy.source.kind === 'signed-order')
      .map(copy => copy.item.line.flight.trim()).filter(Boolean));
    if (signedFlights.size === 1 && placement.media !== 'Digital') placement.flight = [...signedFlights][0];
    const copyImpressions = new Set(evidence.map(copy => count(copy.item.line.impressions)).filter(value => value != null));
    if (placement.media !== 'Digital' && placement.impressions === null && copyImpressions.size === 1) {
      placement.impressions = [...copyImpressions][0];
      placement.impressionsText = String(placement.impressions);
    }
    const draft = draftPlacement(placement);
    if (!draft?.source) return [];
    const feeRate = /^\s*(\d+(?:\.\d{1,2})?)%\s*$/.exec(placement.fee);
    const basisPoints = feeRate ? Math.round(Number(feeRate[1]) * 100) : null;
    const netDigital = draft.media === 'Digital' && placement.netMedia !== null && basisPoints !== null && basisPoints <= 10000 &&
      placement.netMedia + Math.round(placement.netMedia * basisPoints / 10000) === placement.amount;
    return [{ ...draft, ...(netDigital && {amount:placement.netMedia,rate:null,quantity:null,feeBasisPoints:basisPoints}), noCharge: draft.noCharge || normalize(item.line.context) === 'trade',
      source: {...draft.source, facts: [...(draft.source.facts ?? []),
        {label: 'Firm', value: assigned.firm}, {label: 'Representative', value: assigned.rep},
        ...evidence.flatMap(copy => [{label: 'Vendor order', value: copy.source.title},
          {label: 'Vendor flight', value: copy.item.line.flight},
          {label: 'Vendor impressions', value: count(copy.item.line.impressions)}])] } }];
  });
  return {lines, documents: distinctSources(rows.filter(includeRow).map(row => row.source))};
}

function overlappingArchiveFlights(left: string, right: string) {
  if (normalize(left) === normalize(right)) return !!left.trim();
  const dates = (flight: string) => [...flight.matchAll(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/g)].map(([, month, day, year]) =>
    Number((year.length === 2 ? '20' + year : year) + month.padStart(2, '0') + day.padStart(2, '0')));
  const [a, b] = dates(left), [c, d] = dates(right);
  return a <= d && c <= b;
}

const columns = (labels: string[]) => labels.map(label => ({label}));
function moneyCell(value: number | null | undefined, locator: string): CellValue {
  return value == null ? null : { value: value / 100, unit: 'USD', locator, raw: String(value / 100) };
}
function countCell(value: number | null | undefined, locator: string): CellValue {
  return value == null ? null : { value, unit: 'impressions', locator, raw: String(value) };
}
type DigitalHistoryLine = { media: number; fee: number; impressions: number | null; sources: string[] };
function digitalHistoryCells(history: DigitalHistoryLine | undefined,
  workbook: OrderArchive['digitalResearch']): CellValue[] {
  if (!history) return [null, null, null, null, null, null];
  const evidence = history.sources.flatMap(cell => {
    const fact = workbook?.history[cell];
    return fact ? [{ cell, ...fact }] : [];
  });
  const bonus = evidence.reduce((sum, fact) => sum + (fact.bonus ?? 0), 0);
  const hasActivity = history.media > 0 || history.fee > 0 || (history.impressions ?? 0) > 0 || bonus > 0;
  if (!hasActivity) return [null, null, null, null, null, null];
  const paidCells = history.sources.join(', ');
  const shares = evidence.filter(fact => fact.share);
  return [
    history.media > 0 ? moneyCell(history.media, paidCells) : null,
    history.fee > 0 ? moneyCell(history.fee, paidCells) : null,
    history.media + history.fee > 0 ? moneyCell(history.media + history.fee, paidCells) : null,
    countCell(history.impressions, evidence.map(fact => fact.impressionsCell).join(', ')),
    shares.length === 1 ? shares[0].share! : shares.map(fact => `${fact.share} (${fact.cell})`).join(' · '),
    bonus > 0 ? countCell(bonus, evidence.flatMap(fact => fact.bonusCell ?? []).join(', ')) : null,
  ];
}

const digitalHistoryColumns = (year: number) =>
  ['media', 'fee', 'gross', 'impressions', 'spend share', 'bonus impressions'].map(label => `${year} ${label}`);
const researchSorts = new Set(['title', 'program', 'amount', 'impressions']);
const groupLabels: Record<string, string> = {market:'Market', client:'Client', rep:'Rep', firm:'Firm'};
function groupField(value?: string) {
  const key = normalize(value ?? '');
  return Object.hasOwn(groupLabels,key) ? groupLabels[key] : value ?? '';
}
function groupValue(row: ResearchRow, field?: string) {
  const name = normalize(field ?? '');
  if (name === 'market') return row.market;
  if (name === 'rep') return row.rep;
  if (name === 'firm') return row.firm;
  return '';
}
function orderResearchRows(rows: ResearchRow[], labels: {label:string}[], query: ResearchQuery) {
  const measure = (row: ResearchRow, field: 'amount' | 'impressions') => {
    const patterns = field === 'amount' ? [/ allocated$/i,/^placement amount$/i,/ gross$/i,/^spot rate$/i] :
      [/ est\. impressions$/i,/^gross impressions$/i,/^impressions$/i,/^\d{4} impressions$/i];
    for (const pattern of patterns) {
      const index = labels.findIndex(column => pattern.test(column.label));
      const value = measurementValue(row.cells[index]);
      if (value !== null) return value;
    }
    if (field === 'impressions') return row.line?.impressions ?? -1;
    const cents = row.line?.amount ?? row.line?.rate ?? row.periods?.[0]?.line.rate;
    return cents == null ? -1 : cents / 100;
  };
  rows.sort((a,b) => {
    const primary = groupValue(a,query.primary).localeCompare(groupValue(b,query.primary));
    const secondary = groupValue(a,query.secondary).localeCompare(groupValue(b,query.secondary));
    if (primary || secondary) return primary || secondary;
    if (query.sort === 'title' || query.sort === 'program') return a.program.localeCompare(b.program);
    if (query.sort === 'amount' || query.sort === 'impressions') return measure(b,query.sort) - measure(a,query.sort);
    return 0;
  });
}
function finishResearch(labels: {label: string}[], records: ResearchRow[], query: ResearchQuery, available: boolean) {
  const firms = [...new Set(records.map(row => row.firm).filter(Boolean))].sort();
  const reps = [...new Set(records.map(row => row.rep).filter(Boolean))].sort();
  const visible = records.filter(row => (!query.rep || normalize(row.rep) === normalize(query.rep)) &&
    (!query.firm || normalizedFirm(row.firm) === normalizedFirm(query.firm)) &&
    contains([row.program, row.market, row.firm, row.rep, ...row.cells.map(cellText), row.source?.title], query.q));
  const filtered = filterResearchSelection(visible, query);
  orderResearchRows(filtered, labels, query);
  return { columns: labels, ...paginate(filtered, query.page), filterOptions: {rep: reps, firm: firms},
    availability: available ? 'available' as const : 'unconfigured' as const };
}

function filterResearchSelection(rows: ResearchRow[], { selection, shortlist }: ResearchQuery) {
  if (!selection && !shortlist) return rows;
  return rows.filter(row =>
    (!selection || isResearchSelected(row, selection.keys) === (selection.mode === 'selected')) &&
    (!shortlist || shortlist.ids.has(row.id) === (shortlist.mode === 'shortlisted')));
}
function emptyResearchLine(id: string, marketId: string, media: Media, program: string, ref: SourceRef, year: number): OrderLine {
  return { id, marketId, media, program, station: '', format: '', days: '', start: '', end: '',
    rate: null, quantity: null, amount: null, impressions: null, noCharge: false, notes: '',
    source: lineSource(ref, year) };
}

export function verifiedDigitalResearch(
    records:VerifiedInput<'digital-quote'|'past-digital'>[],query:ResearchQuery,available:boolean) {
  const history=query.sheet==='digital-history';
  const labels=columns(['Placement','Vendor','Format','Start','End','Media amount','Fee','Amount due','Impressions','CPM']);
  const rows=records.map(({id,source_ref,verified_at,payload}):ResearchRow=>{
    const {product,vendor,format,start,end,amount,feeBasisPoints,impressions}=payload;
    const rowId='verified-digital:'+id;
    const source:SourceRef={kind:history?'historical-order':'digital-catalog',id:rowId,title:source_ref,version:verified_at};
    const line:OrderLine={id:rowId,marketId:query.marketId,media:'Digital',station:'',program:product,format,days:'',
      start,end,rate:null,quantity:null,amount,feeBasisPoints,impressions,noCharge:false,notes:'',
      source:{...lineSource(source,history?query.year-1:query.year),researchRowId:rowId,
        facts:[{label:'Verified input',value:id},{label:'Vendor',value:vendor}]}};
    const charge=orderLineCharges(line);
    const cpm=calculatedOrderCpm(line);
    return {id:rowId,marketId:query.marketId,market:displayMarket(query.marketId),program:product,firm:vendor,rep:'',
      cells:[product,vendor,format,start,end,moneyCell(amount,''),moneyCell(charge.fee,''),moneyCell(charge.due,''),
        countCell(impressions,''),moneyCell(cpm,'')],source,line:history?null:line};
  });
  return {...finishResearch(labels,rows,query,available),
    availability:available&&!records.length?'missing' as const:available?'available' as const:'unconfigured' as const};
}

export function orderResearch(archive: OrderArchive | null, directory: Directory, query: ResearchQuery) {
  const client = selectedMarket(directory, query.clientId, query.marketId);
  const market = displayMarket(query.marketId);
  if (query.sheet === 'digital') {
    const referenceYear = query.year - 1;
    const digitalWorkbook = archive?.digitalResearch;
    const history = query.clientId === 'epic3' ? CHANNEL_CATALOG.markets[query.marketId] : null;
    const historyYears = Object.keys(history ?? {}).map(Number).filter(year => year < query.year).sort((a, b) => b - a);
    const earlierYears = historyYears.filter(year => year < referenceYear);
    const latestColumns = digitalHistoryColumns(referenceYear);
    const columnsForYear = columns(['Channel', query.year + ' allocated', query.year + ' fee', query.year + ' est. impressions',
      ...latestColumns.slice(0, 4), 'Planning CPM', 'Workbook CPM range', ...latestColumns.slice(4),
      ...earlierYears.flatMap(digitalHistoryColumns)]);
    if (!history) return finishResearch(columnsForYear, [], query, true);
    const plan = new Map<string, Record<string, unknown>>(channelPlan(query.marketId, query.year, query.allocation ?? null, {}).rows
      .map((row: Record<string, unknown>) => [row.id as string, row]));
    const rows: ResearchRow[] = CHANNEL_CATALOG.channels.filter((item: {kind:string}) => item.kind === 'digital')
      .map((channel: {id:string; name:string; cpm:number | null; rateSource?:string}) => {
        const latest = digitalHistoryCells(history[String(referenceYear)]?.lines?.[channel.id], digitalWorkbook);
        const earlier = earlierYears.flatMap(year => digitalHistoryCells(history[year]?.lines?.[channel.id], digitalWorkbook));
        const range = digitalWorkbook?.rates[channel.id];
        const rateSource = channel.rateSource ?? (range ? '2026 CPMs · ' + range.cell : '');
        const item = plan.get(channel.id);
        const plannedGross = count(typeof item?.allocation === 'number' ? item.allocation : null);
        const plannedMedia = count(typeof item?.media === 'number' ? item.media : null);
        const plannedImpressions = count(typeof item?.impressions === 'number' ? item.impressions : null);
        const plannedCpm = cents(typeof item?.cpm === 'number' ? item.cpm : channel.cpm);
        const historicalYear = historyYears.find(year => history[year]?.lines?.[channel.id]?.media > 0);
        const historicalLine = historicalYear === undefined ? null : history[historicalYear].lines[channel.id];
        const usePlan = plannedMedia !== null && plannedMedia > 0;
        const basisYear = usePlan ? query.year : historicalYear ?? referenceYear;
        const digitalDraftValues: DigitalDraftValues = {
          amount: usePlan ? plannedMedia : count(historicalLine?.media),
          impressions: usePlan ? plannedImpressions : count(historicalLine?.impressions) || null,
          cpm: plannedCpm,
        };
        const id = 'digital-catalog|' + query.marketId + '|' + channel.id;
        const source: SourceRef = { kind: 'digital-catalog', id, title: CHANNEL_CATALOG.sourceFile,
          url: CHANNEL_CATALOG.sourceUrl, locator: [rateSource,
            usePlan ? query.year + ' allocation' : historicalLine && basisYear + ' media · ' + historicalLine.sources.join(', '),
          ].filter(Boolean).join(' · ') };
        const cells:CellValue[]=[channel.name,moneyCell(plannedGross,''),moneyCell(typeof item?.fee==='number'?item.fee:null,''),
          countCell(plannedImpressions,''),...latest.slice(0,4),moneyCell(plannedCpm,rateSource),range?.display??null,...latest.slice(4),...earlier];
        const line=emptyResearchLine(id,query.marketId,'Digital',channel.name,source,basisYear);
        line.source={...line.source!,facts:researchFacts(columnsForYear,cells)};
        line.reportedCpm=null;
        return {id,marketId:query.marketId,market,program:channel.name,rep:'',firm:'',source,cells,line,
          ...(query.workflow === 'digital' && {digitalDraftValues})};
      });
    return finishResearch(columnsForYear, rows, query, true);
  }
  if (query.sheet === 'digital-history' && query.workflow === 'broadcast') {
    const lines = archive && archive.year < query.year ? combinedMarketSample(archive,client,query.marketId).lines : [];
    const rows = lines.flatMap((line): ResearchRow[] => {
      if (line.media!=='Digital'||!line.source) return [];
      const source:SourceRef={kind:'historical-order',id:line.source.id,title:line.source.label,
        url:line.source.url,locator:line.source.locator};
      const {media,fee,due}=orderLineCharges(line);
      return [{id:line.id,marketId:query.marketId,market,program:line.program,rep:'',firm:'',source,line:null,
        cells:[line.program,line.format,line.priorFlight??null,moneyCell(media,source.locator??''),
          moneyCell(fee,source.locator??''),moneyCell(due,source.locator??''),countCell(line.impressions,source.locator??'')]}];
    });
    return finishResearch(columns(['Placement','Format','Prior flight','Media amount','Fee','Amount due','Impressions']),rows,query,!!archive);
  }
  if (query.sheet === 'station-history' && query.workflow === 'broadcast') {
    const rows: ResearchRow[] = [];
    if (archive && archive.year < query.year) {
      for (const order of archive.orders) {
        if (knownDigital(order) || !order.type.toLowerCase().includes('vendor')) continue;
        const file = archive.files[order.source];
        const scope = archiveScope(archive, order, query.clientId, [query.marketId]);
        for (const item of scope.lines) {
          if (item.marketId !== query.marketId || item.line.medium !== 'Digital' || item.line.kind !== 'Placement' ||
              item.line.context === 'Trade') continue;
          const placement = archivePlacement(sourceRef(file, !scope.sharedAcrossClients), archive, order, item);
          rows.push({ id: placement.id, marketId: query.marketId, market, program: placement.program,
            rep: file.rep, firm: file.firm, source: placement.source, line: draftPlacement(placement),
            cells: [placement.program, placement.flight, placement.format, moneyCell(placement.amount, placement.source.locator),
              countCell(placement.impressions, placement.source.locator) ?? placement.impressionsText, placement.days] });
        }
      }
    }
    return finishResearch(columns(['Channel','Prior flight','Format','Placement amount','Impressions','Run days']), rows, query, !!archive);
  }
  throw new InputError('Choose research that matches this order workflow.');
}

type RatePeriod = { start: string; through: string; rate: {value: number | null; locator: string;raw?:string;unit?:string}; cpm?: CellValue };
// A verified Lexington TV rate can start in the preceding December. Keep
// the overlap for quote identity. The booking window depends on the rates.
function lexingtonPeriod(query:ResearchQuery,station:string,period:RatePeriod){
  const flight=query.campaignFlight;
  if(flight?.campaignId!=='d4d1cf68-9534-4573-aa04-038badd64625'||query.clientId!=='epic3'||
     query.year!==2027||query.marketId!=='epic3-hill-lexington-ky'||query.sheet!=='tv'||
     !/^(WLEX|WTVQ)$/.test(station)||!period.start.startsWith('2026-12-')||!period.through.startsWith('2027-')||
     !validOrderDate(period.start)||!validOrderDate(period.through)||!validOrderDate(flight.start)||
     !validOrderDate(flight.end)||flight.start>flight.end||flight.start>period.through||flight.end<period.start||
     !flight.start.startsWith('2027-')||!flight.end.startsWith('2027-'))return null;
  return {start:flight.start,end:period.through<flight.end?period.through:flight.end};
}
type PublishedRow = Entry['row'] & {
  avail?: boolean; pricePeriods?: RatePeriod[]; submittedMarketId?: string; researchHold?: boolean;
};
type ResearchPage = Pick<WorkbookView, 'sheet'|'filterOptions'|'groupFields'|'sections'|'page'|'pages'|'matches'>;
type WorkbookLoader = (sheet: SheetName, query: ViewQuery) =>
  Promise<{ view: ResearchPage | null; reviews: {review_key:string;market_id:string}[] }>;

function exactLabels(items: string[], desired: string, compare = normalize) {
  if (!desired) return [''];
  const matches = items.filter(item => compare(item) === compare(desired));
  return matches.length ? matches : [desired];
}

export async function broadcastOrderResearch(directory: Directory, query: ResearchQuery, load: WorkbookLoader,
  radioQuoteDetails?: OrderArchive['radioQuoteDetails'], allRows = false, includeFacts = true) {
  const client = selectedMarket(directory, query.clientId, query.marketId);
  const name = query.sheet;
  if (query.workflow !== 'broadcast' || !['tv','radio','notes','reference','demographics'].includes(name)) {
    throw new InputError('Choose Broadcast Research for this order.');
  }
  const market = displayMarket(query.marketId);
  const [rep, firm] = [query.rep ?? '', query.firm ?? ''];
  const searchAll = allRows || query.quotesOnly || !!query.quoteFilters || !!query.selection || !!query.shortlist
    || Boolean(query.q?.trim()) || researchSorts.has(query.sort ?? '');
  const viewQuery = {
    filters: { market, client: String(client.id).toUpperCase(), rep, firm },
    grouping: { primary: groupField(query.primary), secondary: groupField(query.secondary) },
    page: searchAll ? 1 : query.page ?? 1,
  };
  const first = await load(name as SheetName, viewQuery);
  const view = first.view;
  if (!view) return finishResearch([], [], query, false);
  // The workbook's exact filter uses the published label, which can differ from
  // the campaign's display name. Resolve only reviewed aliases for this market ID.
  const options = view.filterOptions;
  const markets = options.market.filter(label => marketIdsFor(label).includes(query.marketId));
  const selections = (markets.length ? markets : [market]).flatMap(label =>
    exactLabels(options.client,viewQuery.filters.client).flatMap(clientName =>
      exactLabels(options.rep,rep).flatMap(repName =>
        exactLabels(options.firm,firm,normalizedFirm).map(firmName =>
          ({market:label,client:clientName,rep:repName,firm:firmName})))));
  const combinePages = searchAll || selections.length > 1;
  const page = combinePages ? 1 : query.page ?? 1;
  const rows: ResearchRow[] = [];
  const seen = new Set<string>();
  function append(result: Awaited<ReturnType<WorkbookLoader>>, filters: ViewQuery['filters']) {
    if (!result.view) throw new StorageError('Broadcast Research changed while loading the results. Try again.');
    for (const item of broadcastResearchRows(result.view, result.reviews, {...query,market,rep:filters.rep,firm:filters.firm},radioQuoteDetails,includeFacts)) {
      if (!seen.has(item.id)) rows.push(item);
      seen.add(item.id);
    }
  }
  let singleView = view;
  for (const filters of selections) {
    const initial = page === viewQuery.page && Object.entries(filters).every(([key,value]) =>
      viewQuery.filters[key as keyof typeof filters] === value)
      ? first : await load(name as SheetName,{...viewQuery,filters,page});
    const available = initial.view;
    if (!available) throw new StorageError('Broadcast Research changed while loading the results. Try again.');
    singleView = available;
    append(initial,filters);
    if (!combinePages) continue;
    for (let offset = 2; offset <= available.pages; offset += 3) {
      const pages = await Promise.all(Array.from({length:Math.min(3,available.pages-offset+1)}, (_, index) =>
        load(name as SheetName, {...viewQuery,filters,page:offset+index})));
      for (const result of pages) append(result,filters);
    }
  }
  const stationColumn = view.sheet.columns.findIndex(column => column.label === 'Station');
  if (name==='radio') {
    const formats=new Map<string,Set<string>>();
    const callSign=(name:string)=>name.trim().toUpperCase().match(/^[WK][A-Z]{2,4}-(?:AM|FM)\b/)?.[0];
    for (const station of directory.stations) {
      if (!station.active || station.mediaType!=='broadcast-radio' || marketIdFor(station.market)!==query.marketId || !station.network?.trim()) continue;
      const call=callSign(station.name);
      if (!call) continue;
      const entries=formats.get(call)??new Set<string>();
      entries.add(station.network.trim().toLowerCase());
      formats.set(call,entries);
    }
    for (const row of rows) {
      const call=callSign(cellText(row.cells[stationColumn]??''));
      const entries=call&&formats.get(call);
      if (!row.stationFormat&&entries&&entries.size===1) row.stationFormat=[...entries][0];
    }
  }
  const cpmColumns = view.sheet.columns.flatMap((column, index) =>
    ['CPM', 'Reported CPM', 'Calculated CPM'].includes(column.label) ? [index] : []);
  const stationOf = (row: ResearchRow) => cellText(row.cells[stationColumn] ?? '').trim();
  const marketCoverage = query.includeMarketCoverage ? summarizeMarketResearch(rows, stationOf) : undefined;
  const pricesOf = (row: ResearchRow) => [
    ...cpmColumns.map(index => {
      const cell = row.cells[index];
      return cents(typeof cell === 'string' ? cell : measurementValue(cell));
    }),
    ...[row.line, ...(row.periods ?? []).map(period => period.line)]
      .flatMap(line => line ? [line.reportedCpm, line.calculatedCpm ?? calculatedOrderCpm(line)] : []),
  ].filter((price): price is number => price != null);
  const filters = query.quoteFilters;
  const facets = filters ? {
    stations: [...new Set(rows.map(stationOf).filter(Boolean))].sort(),
    prices: [...new Set(rows.flatMap(pricesOf))].sort((a,b)=>a-b),
  } : undefined;
  const quotes = !filters ? rows : rows.filter(row=>{
    if(filters.station&&stationOf(row)!==filters.station)return false;
    if(filters.exact===undefined&&filters.low===undefined&&filters.high===undefined)return true;
    return pricesOf(row).some(price=>(filters.exact===undefined||price===filters.exact)&&
      (filters.low===undefined||price>=filters.low)&&(filters.high===undefined||price<=filters.high));
  });
  const filtered = filterResearchSelection(quotes, query);
  if (combinePages) orderResearchRows(filtered,view.sheet.columns,query);
  const results = allRows ? {rows:filtered,total:filtered.length,page:1,pageCount:1} :
    combinePages ? paginate(filtered,query.page) :
      {rows,total:singleView.matches,page:singleView.page,pageCount:singleView.pages};
  return { columns:view.sheet.columns,groups:view.sheet.groups,...results,groupOptions:view.groupFields,
    filterOptions:options,quoteFacets:facets,marketCoverage,availability:'available' as const };
}

function summarizeMarketResearch(rows: ResearchRow[], stationOf: (row: ResearchRow) => string) {
  const groups = new Map<string, {station: string; vendor: string; rep: string; rows: number; pricedRows: number}>();
  for (const row of rows) {
    const station = stationOf(row);
    if (!station) continue;
    const key = JSON.stringify([normalize(station), normalizedFirm(row.firm), normalize(row.rep)]);
    const group = groups.get(key) ?? {station, vendor: row.firm, rep: row.rep, rows: 0, pricedRows: 0};
    group.rows++;
    if ([row.line, ...(row.periods ?? []).map(period => period.line)]
      .some(line => line?.rate != null && line.start && line.end)) group.pricedRows++;
    groups.set(key, group);
  }
  return {totalRows: rows.length, stations: [...groups.values()].sort((a, b) =>
    a.vendor.localeCompare(b.vendor) || a.station.localeCompare(b.station) || a.rep.localeCompare(b.rep))};
}

// Rep sheets can put separate prices on consecutive rows (e.g. Feb1/27–Mar28/27).
// Keep those periods separate. A single spot rate without a usable period
// uses the market's flight, without changing any source cells.
function campaignQuoteDates(text:string,year:number,flight:NonNullable<ResearchQuery['campaignFlight']>) {
  const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  const normalized=text.replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s*(\d{1,2})\//gi,
    (_,month,day)=>(months.indexOf(month.toLowerCase())+1)+'/'+day+'/')
    .replace(/^\s*(\d{1,2}\/\d{1,2})\s*[-–]\s*(\d{1,2}\/\d{1,2})\s*$/, '$1/'+year+'-$2/'+year);
  const dated=quotedOrderFlight(normalized,year,true);
  if(dated){
    if(dated.start.slice(0,4)===dated.end.slice(0,4))return dated;
    // Multi-year availability may cover all or just part of the campaign.
    if(dated.start<=flight.end&&dated.end>=flight.start)
      return {...dated,start:dated.start<flight.start?flight.start:dated.start,end:dated.end>flight.end?flight.end:dated.end};
    return dated;
  }
  if(validOrderDate(flight.start)&&validOrderDate(flight.end)&&flight.start<=flight.end)
    return {start:flight.start,end:flight.end,weeks:null};
  return null;
}

function broadcastResearchRows(view: ResearchPage, reviews: Awaited<ReturnType<WorkbookLoader>>['reviews'],
  query: ResearchQuery & {market:string;rep:string;firm:string}, radioQuoteDetails?: OrderArchive['radioQuoteDetails'],includeFacts=true) {
  const { sheet:name, market, rep, firm } = query;
  const labels = view.sheet.columns;
  const radio = name === 'radio' ? radioFields(view.sheet, name) : null;
  const spotRate = labels.findIndex(col => col.label === 'Spot rate');
  const televisionCpm = name === 'tv' ? labels.findIndex(col => col.label === 'Calculated CPM') : -1;
  const krdoAudience = name === 'tv' && krdoScope(query.campaignFlight?.campaignId,query.clientId,query.year,query.marketId)
    ? labels.findIndex(col => col.label === 'Audience count') : -1;
  const rows: ResearchRow[] = [];
  for (const entry of view.sections.flatMap(section => section.lines.flat())) {
    const row: PublishedRow = entry.row;
    const review = row.issue && reviews.find(saved => saved.review_key === row.issue?.key);
    const attribution = review ? review.market_id : row.sourceMarketId || marketIdFor(entry.market);
    if (attribution !== query.marketId || normalize(row.client) !== normalize(query.clientId)) continue;
    // A reviewed split can cite the original joint submission. Never cross between the two buyers.
    const split = row.submittedMarketId === 'epic3-rochester-buffalo' && row.sourceMarketId === query.marketId
      && (query.marketId === 'epic3-rochester' || query.marketId === 'epic3-buffalo-east');
    const file = entry.files.find(item => (item.marketId === query.marketId || (split && item.marketId === row.submittedMarketId)) &&
      (!rep || item.rep === rep) && (!firm || item.firm === firm));
    const source: SourceRef | null = file ? { kind: 'broadcast-research', id: file.id, title: file.name, locator: row.locator } : null;
    const cells = [...row.cells];
    const cell = (field: string) => cells[labels.findIndex(col => col.label === field)];
    const quote = cell('Spot rate');
    if (krdoAudience >= 0 && cells[krdoAudience] == null && cell('Station') === 'KRDO-TV') {
      const estimate = krdoEstimate(row.sourceKeys,row.locator,cellText(cell('Program') ?? ''),cellText(cell('Schedule') ?? ''));
      if (estimate) cells[krdoAudience] = estimate;
    }
    // Accept dates on priced schedules, proposals and rate cards as submitted.
    const radioFlight = radio && /^(?:Radio proposal|Radio rate card|Katz market proposal|Cumulus schedule)$/.test(cellText(cell('Source type') ?? ''))
      ? radioQuoteFlight(cellText(cell('Quoted flight') ?? ''), query.year) : null;
    const supplement = name === 'radio' ? radioQuoteDetails?.[row.id] : undefined;
    const reviewed = supplement && supplement.marketId === attribution && supplement.locator === row.locator &&
      typeof quote === 'object' && quote && supplement.rateCell === quote.locator && supplement.rate === quote.value
      ? supplement : undefined;
    const cpmIndex = radio?.cpm ?? televisionCpm;
    if (reviewed) {
      for (const [index, { label }] of labels.entries()) {
        if (Object.hasOwn(reviewed.fields, label)) cells[index] = reviewed.fields[label];
      }
    }
    const calculated=calculateRadioCpm(measurementValue(quote),measurementValue(cell(radio?'AQH (people)':'Audience count')));
    const reportedValue = (quoteCell: CellValue | undefined) =>
      quoteCell && typeof quoteCell === 'object' && 'derived' in quoteCell && quoteCell.derived ? null : measurementValue(quoteCell);
    const reported = reportedValue(cell('Reported CPM')) ?? (radio ? reportedValue(cell('CPM')) : null);
    if (cpmIndex>=0 && (cells[cpmIndex]===undefined || cells[cpmIndex]===null) && calculated!==null) {
      cells[cpmIndex]={value:calculated,raw:String(calculated),unit:'USD',locator:typeof quote==='object'&&quote?quote.locator:'',derived:true} as CellValue;
    }
    const facts=includeFacts?[...researchFacts(labels,cells,view.sheet.groups),{label:'Source row',value:row.locator??null},
      {label:'Source file',value:source?.title??null},
      {label:'Representative',value:file?.rep||entry.rep||null},{label:'Firm',value:file?.firm||entry.firm||null},
      {label:'Source content hashes',value:row.sourceKeys.join(', ')},
      ...(row.pricePeriods?.length?[{label:'All quoted periods',value:JSON.stringify(row.pricePeriods)}]:[]),
      ...entry.files.map((original,index)=>({label:'Original file '+(index+1),value:JSON.stringify(original)}))]:[];
    const station = cellText(cell('Station') ?? '');
    const program = cellText(cell('Program') ?? '') || (radio?cellText(cell('Daypart') ?? ''):'');
    const title = program || station || cellText(row.cells[0] ?? '') || 'Workbook reference';
    const maySelect = !row.researchHold && (name === 'radio' || name === 'tv') && source && (!row.issue || review) && station && program;
    let line: OrderLine | null = null;
    let periods: ResearchRow['periods'];
    if (maySelect) {
      const quoteSource = { ...source, locator: typeof quote === 'object' && quote ? quote.locator : source.locator };
      const draft = { ...emptyResearchLine(row.id, query.marketId, name === 'radio' ? 'Radio' : 'TV', program, quoteSource, query.year),
        station, format: cellText(cell('Spot (sec)') ?? ''), days: cellText(cell('Schedule') ?? ''),
        audience: count(measurementValue(cell(name === 'radio' ? 'AQH (people)' : 'Audience count'))),
        cpm:cents(reported??calculated),reportedCpm:cents(reported),calculatedCpm:cents(calculated),
        source:{...lineSource(quoteSource,query.year),researchRowId:row.id,facts} };
      if (row.pricePeriods?.length) {
        const tiered=hasTieredRates(row.pricePeriods);
        periods = row.pricePeriods.flatMap(period => {
          const rate = cents(period.rate.value);
          if (rate === null || !/^\d{4}-\d{2}-\d{2}$/.test(period.start) ||
              !/^\d{4}-\d{2}-\d{2}$/.test(period.through) || period.start > period.through) return [];
          const dates=Number(period.start.slice(0,4))===query.year&&Number(period.through.slice(0,4))===query.year
            ? {start:period.start,end:period.through} : lexingtonPeriod(query,station,period);
          if(!dates)return [];
          const periodSource = { ...source, locator: period.rate.locator || source.locator };
          return [{ label: period.start + ' – ' + period.through + ' · ' + cellText(moneyCell(rate, period.rate.locator)),
            source: periodSource, line: { ...draft, ...dates, rate,
              cpm: cents(measurementValue(period.cpm)) ??
                cents(calculateRadioCpm(period.rate.value, draft.audience ?? null)),
              reportedCpm:cents(measurementValue(period.cpm)),
              calculatedCpm:cents(calculateRadioCpm(period.rate.value,draft.audience??null)),
              source:{...lineSource(periodSource,query.year),researchRowId:row.id,facts:[...facts,
                {label:'Quote rate unit',value:period.rate.unit??null},
                {label:'Tiered pricing',value:tiered?'yes':'no'},
                {label:'Selected period start',value:period.start},{label:'Selected period end',value:period.through},
                ...researchFacts([{label:'Selected period rate'},{label:'Selected period reported CPM'}],[{...period.rate,unit:period.rate.unit??'USD',raw:period.rate.raw??String(period.rate.value)},period.cpm??null])]} } }];
        });
      } else if (radioFlight && quote && typeof quote === 'object' && /^USD(?:\s*(?:\/|per)\s*spot)?$/i.test(quote.unit ?? '')) {
        const spotsPerWeek = count(measurementValue(cell('Spots per week')));
        const quantity = radioFlight.weeks !== null && spotsPerWeek !== null ? radioFlight.weeks * spotsPerWeek : null;
        const days = draft.days || program.match(/^(M-F|Mo-Fr|Mon-Fri|M-Su|Mo-Su|Sat-Sun|Sat|Sun)(?=\s|$)/i)?.[0] || '';
        line = { ...draft, ...radioFlight, days, spotsPerWeek, quantity, rate: cents(measurementValue(quote)),
          amount: cents(measurementValue(cell('Extended cost'))),
          impressions: count(measurementValue(cell('Gross impressions'))) ??
            (draft.audience !== null && quantity !== null ? draft.audience * quantity : null) };
      } else if (query.campaignFlight && (name==='tv'&&row.avail || name==='radio') &&
          quote && typeof quote==='object' && /^USD(?:\s*(?:\/|per)\s*spot)?$/i.test(quote.unit??'')) {
        const dates=campaignQuoteDates(cellText(cell(name==='tv'?'Effective dates':'Quoted flight')??''),query.year,query.campaignFlight);
        line={...draft,...(dates&&{start:dates.start,end:dates.end}),rate:cents(measurementValue(quote))};
      } else if (reviewed?.year === query.year || row.avail && query.year === 2027) {
        const tvFlight = name === 'tv' ? quotedOrderFlight(cellText(cell('Effective dates') ?? ''), query.year) : null;
        line = { ...draft, ...(tvFlight && { start: tvFlight.start, end: tvFlight.end }), rate: cents(measurementValue(quote)) };
      } else {
        // A station schedule can be copied without applying an unverified current rate.
        line = {...draft,cpm:null,reportedCpm:null,calculatedCpm:null};
      }
    }
    if (periods?.length) {
      for (const [index, key] of [[spotRate, 'rate'], [televisionCpm, 'cpm']] as const) {
        if (index < 0 || cells[index] != null && cells[index] !== '') continue;
        const amounts = periods.flatMap(({ line }) => {
          const rate = line.rate;
          if (rate === null || rate === undefined) return [];
          return key === 'rate' ? [rate] : cents(calculateRadioCpm(rate / 100,line.audience ?? null)) ?? [];
        });
        if (!amounts.length) continue;
        const low = Math.min(...amounts), high = Math.max(...amounts);
        const sourceCell = periods[0].source.locator ?? '';
        cells[index] = low === high ? moneyCell(low,sourceCell) :
          [low,high].map(value => cellText(moneyCell(value,sourceCell))).join('–');
      }
    }
    if (query.quotesOnly && line?.rate == null && !periods?.length) continue;
    if (contains([title, entry.rep, entry.firm, source?.title, ...cells.map(cellText)], query.q)) {
      rows.push({ id: row.id, marketId: query.marketId, market,
      program: title, firm: file?.firm || entry.firm, rep: file?.rep || entry.rep, cells, source, line,
      ...(radio&&{stationFormat:cellText(cell('Station format')??'')||cellText(cell('Genre')??''),
        radioDisplayGenre:submittedRadioGenre(row.sourceKeys,station)}),
      ...(periods?.length && {periods}) });
    }
  }
  return rows;
}

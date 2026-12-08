import { check, object } from './domain/types';
import { marketOrderKey } from './orders/market-order';

export const checklistGroups = [
  ['research','Research & rates'], ['approval','Client approval'],
  ['traffic','Rep orders & ad copy'], ['reconcile','Reconciliation & billing'],
] as const;

export const checklistItems = {
  research: ['research','Research on file'],
  digital: ['research','Digital recommendations prepared'],
  worksheet: ['research','Worksheet completed'],
  needRates: ['research','Need rates sent to rep'],
  rates: ['research','Rates negotiated'],
  msa: ['approval','Client signed MSA / SOW'],
  draft: ['approval','Order draft saved'],
  orderSheet: ['approval','Client media order sheet done'],
  clientPdf: ['approval','Client PDF sent'],
  clientApproval: ['approval','Client e-signed media order'],
  kyleFolder: ['approval','Client PDF filed'],
  repSend: ['traffic','Order PDF sent to rep'],
  repSign: ['traffic','Rep signed media order'],
  repFolder: ['traffic','Signed rep order filed'],
  copy: ['traffic','Ad copy and instructions sent'],
  confirmation: ['traffic','Station confirmation received'],
  checked: ['traffic','Station confirmation checked'],
  analysis: ['reconcile','FFM Media Analysis updated'],
  sales: ['reconcile','Added to Sales Summary'],
  matchesAnalysis: ['reconcile','Order matches analysis'],
  matchesMarkets: ['reconcile','Order matches market dates, deadlines and budget'],
  arielle: ['reconcile','Media orders sent to Arielle'],
  invoiced: ['reconcile','Arielle invoiced client'],
  va: ['reconcile','VA checked the media order'],
} as const;
export type ChecklistItem = keyof typeof checklistItems;
export const overviewItems: readonly ChecklistItem[] = [
  'research','digital','rates','draft','clientApproval','repSend','copy','checked','sales',
];
export const subjectItems: readonly ChecklistItem[] = [
  'research','needRates','rates','repSend','repSign','repFolder','copy','confirmation','checked',
];

export const automaticItems: readonly ChecklistItem[] = ['research','draft','copy','repSend'];
export const checklistChoices = ['auto','done','open','na'] as const;
export type ChecklistChoice = typeof checklistChoices[number];
export type ChecklistScope = {id: string; clientId: string; year: number};
export type ChecklistMarket = {id: string; name: string; region: string; start: string; end: string};
export type ChecklistEvidence = {label: string; href: string};
export type ChecklistSubject = {id: string; kind: 'rep' | 'station'; label: string; detail: string; research?: ChecklistEvidence; repSend?: ChecklistEvidence};
export type ChecklistMarketView = ChecklistMarket & {
  automatic: Partial<Record<ChecklistItem, ChecklistEvidence>>;
  subjects: ChecklistSubject[];
};

export type ChecklistResearch = {
  market_id: string | null;
  conversation_id: string;
  state: string;
  duplicate_of: string | null;
  ff_research_conversations: {
    mode: string;
    manifest: {clientId: string; campaignKey: string; firmName: string; uploadTestKey?: string};
    recipient: {repId?: string; name?: string; firmName?: string; to?: string};
  };
};
export type ChecklistOrder = {
  id: string;
  origin_key: string | null;
  market_ids: string[];
  revision: number;
  lines: {marketId: string; station: string; media: string}[] | null;
  currentIssueId?: string;
};
export type ChecklistSend = {
  id: string; order_id: string; issue_id: string; revision: number; type: string;
  detail: {recipient?: string; sentAt?: string}; corrects_event_id: string | null;
};
export type ChecklistCopy = {
  id: string;
  marketId: string;
  step: string;
  copySentAt: string | null;
  orderIds: string[];
  legacyRefs: {campaignId: string; marketId: string}[];
};
export type ChecklistChange = {marketId: string; subject: string; item: ChecklistItem | 'notes'; value: string; revision: number};
export type ChecklistEntry = ChecklistChange & {updatedAt: string; updatedBy: string};
export type ChecklistView = {
  campaign: ChecklistScope & {name: string; clientName: string; start: string; end: string};
  markets: ChecklistMarketView[];
  entries: ChecklistEntry[];
};

export const campaignChecklistUrl = (id: string) => '/campaign/checklist?' + new URLSearchParams({campaignId:id});
export const checklistCampaignParams = (scope: ChecklistScope) =>
  new URLSearchParams({campaignId:scope.id, clientId:scope.clientId, year:String(scope.year),workflow:'broadcast'});

export function checklistKey(item: Pick<ChecklistChange,'marketId'|'subject'|'item'>) {
  return JSON.stringify([item.marketId,item.subject,item.item]);
}

export function checklistValue(evidence: ChecklistEvidence | undefined, value?: string) {
  if (value === 'na') return {checked:false,mode:'na'} as const;
  if (value === 'done' || value === 'open') return {checked:value === 'done',mode:'manual'} as const;
  return evidence ? {checked:true,mode:'automatic'} as const : {checked:false,mode:'open'} as const;
}

export function parseChecklistChange(raw: unknown): ChecklistChange {
  check(object(raw), 'Enter a checklist change.');
  const {marketId,subject,item,value,revision} = raw;
  check(typeof marketId === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(marketId), 'Choose a campaign market.');
  check(typeof subject === 'string' && subject.length <= 230, 'Choose a rep or station.');
  check(typeof item === 'string' && (item === 'notes' || Object.hasOwn(checklistItems,item)), 'Choose a checklist item.');
  check(typeof value === 'string', 'Enter a checklist value.');
  check(Number.isInteger(revision) && revision >= 0 && revision < 2_147_483_647, 'Reload the checklist before saving.');
  if (item === 'notes') {
    check(subject === '' && value.length <= 2000, 'Enter market notes up to 2,000 characters.');
    return {marketId,subject,item,value:value.trim(),revision};
  }
  check(checklistChoices.some(choice => choice === value), 'Choose a checklist status.');
  const step = item as ChecklistItem;
  check(!subject || subjectItems.includes(step), 'Choose a market-level checklist item.');
  return {marketId,subject,item:step,value,revision};
}

export function projectChecklistMarket(scope: ChecklistScope, market: ChecklistMarket, files: ChecklistResearch[],
  draft: ChecklistOrder | undefined, copy: ChecklistCopy[], sends: ChecklistSend[] = []): ChecklistMarketView {
  const automatic: ChecklistMarketView['automatic'] = {};
  const subjects = new Map<string,ChecklistSubject>();
  const repAddresses = new Map<string,string>();
  for (const file of files) {
    const c = file.ff_research_conversations;
    if (file.market_id !== market.id || file.state !== 'ready' || file.duplicate_of !== null || c?.mode !== 'live' ||
      c.manifest.uploadTestKey || c.manifest.clientId !== scope.clientId || c.manifest.campaignKey !== scope.year + '-research') continue;
    const research = {label:'Verified ' + scope.year + ' research received',href:'/research/' + encodeURIComponent(file.conversation_id)};
    automatic.research ??= research;
    const recipient = c.recipient;
    if (recipient?.repId && recipient.name) {
      const id = 'rep:' + recipient.repId;
      subjects.set(id,{id,kind:'rep',label:recipient.name,detail:recipient.firmName || c.manifest.firmName,research});
      if (recipient.to && !repAddresses.has(id)) repAddresses.set(id,recipient.to.trim().toLowerCase());
    }
  }

  const correctOrder = draft && draft.market_ids.length === 1 && draft.market_ids[0] === market.id &&
    draft.origin_key === marketOrderKey(scope.clientId,scope.year,market.id) ? draft : undefined;
  const placements = (correctOrder?.lines ?? []).filter(line => line.marketId === market.id);
  if (placements.length) {
    const params = checklistCampaignParams(scope);
    params.set('marketId',market.id);
    params.set('section',placements.every(line=>line.media==='Digital')?'digital':'broadcast');
    automatic.draft = {label:'Saved market order contains ' + placements.length + (placements.length === 1 ? ' placement' : ' placements'),href:'/campaign/orders?' + params};
    for (const line of placements) {
      if (!line.station) continue;
      const id = 'station:' + line.media + ':' + line.station;
      subjects.set(id,{id,kind:'station',label:line.station,detail:line.media});
    }
  }

  if (correctOrder?.currentIssueId && automatic.draft) {
    const events = sends.filter(event=>event.order_id===correctOrder.id &&
      event.issue_id===correctOrder.currentIssueId && event.revision===correctOrder.revision);
    const corrected = new Set(events.map(event=>event.corrects_event_id));
    for (const [id,address] of repAddresses) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) continue;
      const send = events.find(event=>event.type==='sent' && !corrected.has(event.id) &&
        event.detail.recipient?.trim().toLowerCase()===address && event.detail.sentAt);
      if (!send?.detail.sentAt) continue;
      const subject = subjects.get(id);
      if (subject) subject.repSend = {label:'Order PDF send recorded ' + send.detail.sentAt.slice(0,10),href:automatic.draft.href};
    }
  }

  const copySent = copy.find(deadline => deadline.marketId === market.id && deadline.step === 'copy' &&
    deadline.copySentAt && (
      deadline.legacyRefs.some(ref => ref.campaignId === scope.id && ref.marketId === market.id) ||
      (correctOrder && deadline.orderIds.includes(correctOrder.id))
    ));
  if (copySent?.copySentAt) {
    automatic.copy = {label:'Ad copy send recorded ' + copySent.copySentAt.slice(0,10),
      href:'/campaign/calendar?' + checklistCampaignParams(scope)};
  }
  return {...market,automatic,subjects:[...subjects.values()]};
}

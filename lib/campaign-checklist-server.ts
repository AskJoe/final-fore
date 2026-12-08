import { AccessError, requireMember } from './access';
import { campaignKey, Service } from './service';
import { StorageError, SupabaseStore } from './store';
import { Conflict, InputError } from './domain/types';
import { marketOrderKey } from './orders/market-order';
import { ordersAdmin } from './orders/runtime';
import { orderStore, type OrderSummary } from './orders/store';
import { readAll } from './research/read-all';
import {
  projectChecklistMarket, type ChecklistChange, type ChecklistEntry, type ChecklistMarket,
  type ChecklistOrder, type ChecklistResearch, type ChecklistScope, type ChecklistSend, type ChecklistView,
} from './campaign-checklist';

type Member = Awaited<ReturnType<typeof requireMember>>;
type ChecklistRow = {
  market_id: string; subject: string; item: ChecklistEntry['item']; value: string;
  revision: number; updated_at: string; updated_label: string;
};
const entryFields = 'market_id,subject,item,value,revision,updated_at,updated_label';
function entry(row: ChecklistRow): ChecklistEntry {
  return {marketId:row.market_id,subject:row.subject,item:row.item,value:row.value,revision:row.revision,
    updatedAt:row.updated_at,updatedBy:row.updated_label};
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function campaignForChecklist(member: Member, id: string) {
  if (!uuid.test(id)) throw new AccessError('Choose a saved campaign to open its checklist.',404);
  const store = new SupabaseStore(member.supabase);
  const record = await store.get(campaignKey(id));
  if (record?.kind !== 'campaign' || record.payload.workflow !== 'broadcast') {
    throw new AccessError('Campaign checklist not found.',404);
  }
  const {details,rows} = await new Service(store).get('campaign',new URLSearchParams({id}));
  const campaign: ChecklistView['campaign'] = {
    id, name:details.name, clientId:details.clientId === 'weed-man' ? 'epic3' : details.clientId,
    clientName:details.clientName ?? '',year:details.year,start:details.start,end:details.end,
  };
  const markets: ChecklistMarket[] = rows.map((row: {marketId: string; name: string; region: string; start: string; end: string}) =>
    ({id:row.marketId,name:row.name,region:row.region,start:row.start,end:row.end}));
  return {campaign,markets};
}

async function researchForMarkets(member: Member, scope: ChecklistScope, marketIds: string[]) {
  if (!marketIds.length) return [];
  const {data} = await readAll(member.supabase.from('ff_research_files')
    .select('market_id,conversation_id,state,duplicate_of,ff_research_conversations!inner(mode,manifest,recipient)')
    .in('market_id',marketIds)
    .eq('state','ready').is('duplicate_of',null)
    .eq('ff_research_conversations.mode','live')
    .eq('ff_research_conversations.manifest->>clientId',scope.clientId)
    .eq('ff_research_conversations.manifest->>campaignKey',scope.year + '-research')
    .order('created_at',{ascending:false}).order('id'));
  return data as unknown as ChecklistResearch[];
}

async function ordersForMarkets(admin: ReturnType<typeof ordersAdmin>, scope: ChecklistScope, marketIds: string[]) {
  const drafts: ChecklistOrder[] = [];
  for (let offset = 0; offset < marketIds.length; offset += 50) {
    const origins = marketIds.slice(offset,offset + 50).map(marketId=>marketOrderKey(scope.clientId,scope.year,marketId));
    const {data,error} = await admin.from('ff_order_drafts')
      .select('id,origin_key,market_ids,revision,lines:document->lines')
      .eq('client_id',scope.clientId).eq('year',scope.year).eq('workflow','broadcast').in('origin_key',origins);
    if (error) throw new StorageError('Unable to load saved market placements.');
    drafts.push(...(data as unknown as ChecklistOrder[]));
  }
  return drafts;
}

async function currentSendEvidence(admin: ReturnType<typeof ordersAdmin>, drafts: ChecklistOrder[], orders: OrderSummary[]) {
  const byOrder = new Map(orders.map(order=>[order.id,order]));
  const issueIds: string[] = [];
  for (const draft of drafts) {
    const issue = byOrder.get(draft.id)?.currentIssue;
    if (issue?.sent && issue.revision===draft.revision) {
      draft.currentIssueId = issue.id;
      issueIds.push(issue.id);
    }
  }
  const events: ChecklistSend[] = [];
  for (let offset = 0; offset < issueIds.length; offset += 50) {
    const {data} = await readAll(admin.from('ff_order_events')
      .select('id,order_id,issue_id,revision,type,detail,corrects_event_id')
      .in('issue_id',issueIds.slice(offset,offset + 50)).in('type',['sent','sendCorrected'])
      .order('created_at',{ascending:false}).order('id'));
    events.push(...data as ChecklistSend[]);
  }
  return events;
}

export async function readCampaignChecklist(member: Member,id: string): Promise<ChecklistView> {
  const {campaign,markets} = await campaignForChecklist(member,id);
  const ids = markets.map(market=>market.id);
  const admin = ordersAdmin();
  const [files,drafts,workspace,entries] = await Promise.all([
    researchForMarkets(member,campaign,ids), ordersForMarkets(admin,campaign,ids),
    orderStore(admin).readWorkspace(campaign.clientId,campaign.year),
    readAll(member.supabase.from('ff_campaign_checklist').select(entryFields).eq('campaign_record_id',campaignKey(id))
      .order('market_id').order('subject').order('item')),
  ]);
  const draftsByMarket = new Map(drafts.filter(order=>order.market_ids.length===1).map(order=>[order.market_ids[0],order]));
  const currentMarkets = new Set(ids);
  const deadlines = workspace.calendars.flatMap(calendar=>calendar.deadlines);
  const sends = await currentSendEvidence(admin,drafts,workspace.orders);
  return {
    campaign,
    markets:markets.map(market=>projectChecklistMarket(campaign,market,files,draftsByMarket.get(market.id),deadlines,sends)),
    entries:(entries.data as ChecklistRow[]).filter(row=>currentMarkets.has(row.market_id)).map(entry),
  };
}

export async function saveCampaignChecklist(member: Member,id: string,change: ChecklistChange): Promise<ChecklistEntry> {
  const {campaign,markets} = await campaignForChecklist(member,id);
  const market = markets.find(row=>row.id===change.marketId);
  if (!market) throw new AccessError('This market is no longer in the campaign.',404);
  const admin = ordersAdmin();
  if (change.subject) {
    const [files,drafts] = await Promise.all([
      researchForMarkets(member,campaign,[market.id]), ordersForMarkets(admin,campaign,[market.id]),
    ]);
    const projected = projectChecklistMarket(campaign,market,files,drafts[0],[]);
    if (!projected.subjects.some(subject=>subject.id===change.subject)) {
      throw new InputError('This rep or station is no longer listed for the market.');
    }
  }

  const {data,error} = await admin.rpc('ff_set_campaign_checklist',{
    p_campaign_id:id,p_market_id:market.id,p_subject:change.subject,p_item:change.item,p_value:change.value,
    p_expected_revision:change.revision,p_actor:member.user.id,p_actor_label:member.user.email || 'Final Fore team member',
  });
  if (error?.code==='PT409') throw new Conflict('A teammate changed this item. Review the latest choice before saving again.');
  if (error?.code==='PT404') throw new AccessError('This market is no longer in the campaign.',404);
  if (error?.code==='PT403') throw new AccessError('Final Fore membership is required.',403);
  if (error) throw new StorageError('Unable to save the campaign checklist.');
  return entry(data as ChecklistRow);
}

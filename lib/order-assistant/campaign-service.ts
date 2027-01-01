import { marketQuoteLoader } from '../broadcast/store';
import { CHANNELS, MARKETS } from '../domain/catalogs';
import { check, Conflict } from '../domain/types';
import { publishedLibrary } from '../instruction-library/store';
import { heatMapDataset } from '../orders/heat-map-dataset';
import { readBroadcastSlotIdentities } from '../orders/broadcast-slot-store';
import { marketOrderKey } from '../orders/market-order';
import { weeklyAssignmentCounts } from '../orders/spot-assignments';
import { buyingReview } from '../orders/buying-review';
import { spendable } from '../orders/buyer-options';
import { orderTime } from '../orders/order-time';
import { reviewOrderNegotiations } from '../orders/negotiations';
import { withBroadcastDelivery, orderLineCharges } from '../orders/metrics';
import { loadBuyingPolicy } from '../orders/order-policy';
import type { OrderRuntime } from '../orders/runtime';
import { broadcastOrderResearch } from '../orders/sources';
import { stationBooks } from '../orders/station-books';
import { radioSubmissions } from '../orders/radio-submissions';
import { spring } from '../../app/campaign/workbook/spring';
import {broadcastCallsign as callsign,indexRadioBooks,matchedRadioWindow,radioClockHour as wholeHour} from '../orders/broadcast-radio-evidence';
import { validOrderDate, type OrderDocument } from '../orders/store';
import { verifiedInputs } from '../orders/verified-inputs';
import { broadcastShortlist,excludedRadioFormat,isNewsOrSports } from '../orders/broadcast-shortlist';
import { campaignKey } from '../service';
import { StorageError } from '../store';
import type { CampaignScope } from './campaign-scope';
import { canonicalDigest } from './digest';
import { comparableCpm,compareSopPrice,expandedDaysCpm } from './sop-pricing';
import {
  campaignBuyingRules, coversFlight, intersectFlight, planMix, rankSpots, tvCoverage,
  type Flight, type MediaFilter, type RadioDaypartPlan, type RadioPattern, type RadioStrategy, type Spot,
} from './campaign-planning';

type Region = { id: string; name: string };
type Market = {
  id: string; name: string; region: string; flight: Flight | null;
  radioBudget: number | null; sharedBudget: boolean; available: number | null;
  budget: { allocation: number | null; broadcast: number | null; digital: number | null; sharedWith: string | null };
};
type Campaign = { id: string; name: string; clientId: string; year: number; revision: number; regions: Region[]; markets: Market[] };
type Picker = {
  campaigns: Pick<Campaign,'id'|'name'|'year'>[]; campaign: Campaign | null;
  selectedRegions: string[]; selectedMarkets: string[]; scope?: CampaignScope; message?: string;
};
type PickerInput = { campaign?: string; regions?: string[]; markets?: string[]; scope?: CampaignScope };
type MarketInput = { campaignId: string; marketId: string; revision: number; media: MediaFilter };
const unassigned = 'Unassigned';
const media = { TV:'tv', Radio:'radio' } as const;
const normalize = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '');
const money = (value: unknown) => Number.isSafeInteger(value) && Number(value) >= 0 ? Number(value) : null;
function budgetedMedia(channels: Record<string,unknown> | undefined, media: 'broadcast' | 'digital') {
  let total: number | null = null;
  for (const [id,value] of Object.entries(channels ?? {})) {
    const amount=money(value);
    if (Object.hasOwn(CHANNELS,id) && CHANNELS[id].kind===media && amount!==null) total=(total??0)+amount;
  }
  return total;
}
const empty: OrderDocument = { number:'', date:'', clientName:'', vendor:'', rep:'', buyer:'', buyerEmail:'', billing:'', terms:'', start:'', end:'', notes:'', lines:[] };
const ratingDemo = (value:string) => value.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^(?:cs)?(?:adults|a)?(?=\d)/,'');

export function matchesPriorMarchTvEvidence(demo:string|undefined,book:string,policyAudience:string|undefined,year:number) {
  if(!demo||!policyAudience)return false;
  const expected=ratingDemo(policyAudience.split('(')[0]);
  const shortYear=String(year-1).slice(-2);
  const standard=new RegExp('^(?:CS|Comscore|Nielsen)[ -]Mar[ /-]'+(year-1)+'$','i');
  const comscore=new RegExp('^(?:(?:CS|Comscore)[ -]Mar[ /-]'+(year-1)+'|Mar'+shortYear+' Comscore Live)$','i');
  const sourceBook=book.trim();
  // Some submitted Comscore sheets explicitly spell out Persons for the age band.
  const persons=demo.trim().match(/^CS[- ]Persons\s+(\d+)[–—-](\d+)$/i);
  if(persons)return comscore.test(sourceBook)&&persons[1]+persons[2]===expected;
  // These indexed Nielsen submissions name the provider in the audience column.
  const nielsenPersons=demo.trim().match(/^DMA P(\d+)[–—-](\d+) - Nielsen$/i);
  if(nielsenPersons)
    return sourceBook.toLowerCase()==='mar/'+(year-1)+'ls (pav)'&&nielsenPersons[1]+nielsenPersons[2]===expected;
  return ratingDemo(demo)===expected&&(standard.test(sourceBook)||comscore.test(sourceBook));
}

function flightDates(start: unknown, end: unknown): Flight | null {
  return typeof start === 'string' && typeof end === 'string' && validOrderDate(start) && validOrderDate(end) && start <= end ? { start, end } : null;
}

function choose<T extends { id: string; name: string }>(rows: T[], values: string[] = []) {
  return values.flatMap(value => {
    const key = normalize(value);
    if (!key) return [];
    const matches = rows.filter(row => normalize(row.id) === key || normalize(row.name) === key);
    return matches.length === 1 ? [matches[0].id] : [];
  });
}

// Use the same exact quote key as the regional Negotiations tab. A pending
// counter or a different period for the same show cannot authorize a buy.
export function campaignPrice(card:{medium:'TV'|'Radio';researchRowId?:string;quoteStart?:string;quoteEnd?:string;rate:number|null},
  approvals:ReadonlyMap<string,number>,linked?:number){
  const key=JSON.stringify([card.medium,card.researchRowId,card.quoteStart||'',card.quoteEnd||'']);
  const agreed=card.researchRowId?approvals.get(key):undefined;
  const priceConflict=agreed!=null&&linked!=null&&agreed!==linked;
  const rate=priceConflict?null:agreed??linked??card.rate;
  return {rate,priceConflict,approved:!priceConflict&&(agreed!=null||linked!=null)};
}

async function approvedOffers(admin:OrderRuntime['admin'],campaign:Campaign,market:Market){
  const approvals=new Map<string,number>();
  for(let offset=0;;offset+=500){
    const {data,error}=await admin.from('ff_campaign_negotiations').select('quote_key,approved_rate,media')
      .match({campaign_id:campaign.id,client_id:campaign.clientId,year:campaign.year,market_id:market.id})
      .in('media',['TV','Radio']).not('approved_rate','is',null).order('id').range(offset,offset+499);
    if(error||!data)throw new StorageError('Could not verify negotiated broadcast rates.');
    for(const row of data){
      if(Number.isSafeInteger(row.approved_rate)&&row.approved_rate>0&&row.quote_key.startsWith('["'+row.media+'",'))
        approvals.set(row.quote_key,row.approved_rate);
    }
    if(data.length<500)return approvals;
  }
}

function matchesStation(station:string,configured:string){
  const call=callsign(station),target=callsign(configured);
  return !!call&&!!target&&(call===target||call.replace(/-(AM|FM)$/,'')===target);
}

export class CampaignPlanner {
  constructor(private readonly runtime: OrderRuntime) {}

  private async catalog() {
    const [records, {data:directory}] = await Promise.all([
      this.runtime.directoryStore.list('campaign'), this.runtime.share.directory(),
    ]);
    const clients = new Map(directory.clients.map(client => [client.id, client]));
    const campaigns: Campaign[] = [];
    for (const {payload, version} of records) {
      const clientId = payload.clientId === 'weed-man' ? 'epic3' : payload.clientId;
      const client = clients.get(clientId);
      if (!client || payload.workflow !== 'broadcast' || !Array.isArray(payload.markets)) continue;
      const assigned = new Set(client.marketIds);
      const budgetOwners = new Map(payload.markets.filter(row => assigned.has(row.marketId)).map(row => [row.marketId,row]));
      const markets: Market[] = payload.markets.filter(row => assigned.has(row.marketId)).map(row => {
        const region = row.region || unassigned;
        const regional = payload.regions?.[region];
        const owner = row.sharedBudgetMarketId ? budgetOwners.get(row.sharedBudgetMarketId) : row;
        return {
          id: row.marketId,
          name: String(row.name || MARKETS[row.marketId]?.name || row.marketId),
          region,
          flight: flightDates(row.start || regional?.start || payload.start, row.end || regional?.end || payload.end),
          radioBudget: money(row.channels?.r5), available:spendable(row),
          sharedBudget: Boolean(row.sharedBudgetMarketId),
          budget: {
            allocation:money(owner?.override),
            broadcast:budgetedMedia(owner?.channels,'broadcast'),
            digital:budgetedMedia(owner?.channels,'digital'),
            sharedWith:owner && owner!==row ? String(owner.name || MARKETS[owner.marketId]?.name || owner.marketId) : null,
          },
        };
      });
      if (markets.length) campaigns.push({ id:payload.id, name:payload.name, clientId, year:payload.year, revision:version,
        markets:markets.sort((a,b) => a.name.localeCompare(b.name)),
        regions:[...new Set(markets.map(row => row.region))].sort().map(name => ({id:name,name})),
      });
    }
    return {campaigns:campaigns.sort((a,b) => b.year-a.year || a.name.localeCompare(b.name)), directory};
  }

  async picker(input: PickerInput): Promise<Picker> {
    const {campaigns} = await this.catalog();
    if (input.scope) {
      const { campaignId, region, marketId } = input.scope;
      const campaign = campaigns.find(row => row.id === campaignId);
      check(campaign, 'This campaign is unavailable.');
      const market = campaign.markets.find(row => row.id === marketId);
      check(!marketId || market, 'This market is outside the campaign.');
      check(!region || campaign.regions.some(row => row.id === region), 'This region is outside the campaign.');
      check(!region || !market || market.region === region, 'This market is outside the region.');
      return {
        campaigns: [{ id: campaign.id, name: campaign.name, year: campaign.year }], campaign,
        selectedRegions: market ? [market.region] : region ? [region] : [],
        selectedMarkets: market ? [market.id] : [],
        scope: { campaignId, region: market?.region ?? region, marketId },
      };
    }
    const exact = choose(campaigns,input.campaign?[input.campaign]:[])[0];
    const partial = input.campaign && normalize(input.campaign).length>=3
      ? campaigns.filter(campaign=>normalize(campaign.name).includes(normalize(input.campaign!))) : [];
    const campaign = campaigns.find(row=>row.id===exact) ?? (partial.length===1?partial[0]:undefined);
    const regions = campaign ? choose(campaign.regions, input.regions) : [];
    const markets = campaign ? choose(campaign.markets, input.markets) : [];
    return {
      campaigns:campaigns.map(({id,name,year}) => ({id,name,year})),
      campaign:campaign ?? null,
      selectedRegions:regions,
      selectedMarkets:markets,
      ...(input.campaign && !campaign && {message:'Choose the matching campaign from Final Fore.'}),
    };
  }

  async spots(input: MarketInput) {
    const {campaigns,directory} = await this.catalog();
    const campaign = campaigns.find(row => row.id === input.campaignId);
    const market = campaign?.markets.find(row => row.id === input.marketId);
    check(campaign && market, 'Choose a market assigned to this campaign.');
    if (campaign.revision !== input.revision) throw new Conflict('The campaign changed. Reopen the planner for the latest flight dates.');
    const {admin,supabase,directoryStore} = this.runtime;
    const scope = {clientId:campaign.clientId, marketId:market.id, year:campaign.year};
    const order = async () => {
      const result = await admin.from('ff_order_drafts').select('id,revision,market_ids,document')
        .eq('origin_key',marketOrderKey(scope.clientId,scope.year,scope.marketId))
        .eq('client_id',scope.clientId).eq('year',scope.year).eq('workflow','broadcast').maybeSingle();
      if (result.error) throw new StorageError('Could not read this market order.');
      const row = result.data;
      check(!row || (row.market_ids.length === 1 && row.market_ids[0] === market.id &&
        (row.document as OrderDocument).lines.every(line => line.marketId === market.id)), 'Order and market do not match.');
      return row;
    };
    const load = marketQuoteLoader(supabase, AbortSignal.timeout(20000));
    const research = (medium: keyof typeof media) => broadcastOrderResearch(directory, {
      workflow:'broadcast', sheet:media[medium], ...scope, page:1, q:'',
      campaignFlight:market.flight?{...market.flight,campaignId:campaign.id}:undefined,
    },load,undefined,true,false);
    const [saved, library, history, priorPlacements, approved, tv, radio, agreedRates] = await Promise.all([
      order(), publishedLibrary(admin,scope.clientId),
      verifiedInputs(admin,{...scope,year:scope.year-1},'past-broadcast'),
      verifiedInputs(admin,{...scope,year:scope.year-1},'past-broadcast-placement'),
      verifiedInputs(admin,scope,'broadcast-rate'),
      research('TV'), research('Radio'), approvedOffers(admin,campaign,market),
    ]);
    const policy = await loadBuyingPolicy(admin,scope,library.client);
    const identities=await readBroadcastSlotIdentities(admin,scope,history.records,priorPlacements.records);
    const approvedRates = new Map(approved.records.map(row => [row.id,row.payload]));
    const doc = (saved?.document as OrderDocument | undefined) ?? empty;
    const review=buyingReview(doc,scope,library.client?.content,market.available);
    const flight = market.flight ?? flightDates(doc.start,doc.end);
    const enabled = library.client?.content.broadcastPlanning === true;
    const allowed = policy.effective.allowedMedia;
    const savedBroadcast = doc.lines.filter(line => line.media !== 'Digital').map(withBroadcastDelivery);
    const cards = flight ? heatMapDataset({...doc,start:flight.start,end:flight.end}, {
      market:market.name, marketId:market.id, orderId:saved?.id??'', campaign:campaign.id,
      revision:saved?.revision??0, year:scope.year, budget:0, sheets:{TV:tv,Radio:radio},
      priorPlacements:priorPlacements.records.map(row=>row.payload),
      identities,
      priorRates:{
        TV:history.records.filter(row=>row.payload.media==='TV').map(row=>({...row.payload,source:row.source_ref})),
        Radio:history.records.filter(row=>row.payload.media==='Radio').map(row=>({...row.payload,source:row.source_ref})),
      },
    }).cards : [];
    const priorMarch = /march|\bmar\b/i.test(policy.effective.ratingPeriod??'');
    const radioRatings=priorMarch&&scope.clientId==='epic3'&&scope.year===2027&&input.media!=='TV'
      ? await stationBooks(admin,scope.marketId,null):[];
    const radioBooks=indexRadioBooks(radioRatings);
    const radioFormats=new Map(cards.filter(card=>card.medium==='Radio'&&card.genre).map(card=>[callsign(card.station),card.genre]));
    const hourlyRadio=Array.from({length:13},(_,index)=>{
      const start=360+60*index,window=wholeHour(start)+'-'+wholeHour(start+60);
      const stations=[...radioBooks].flatMap(([station,book])=>{
        const format=radioFormats.get(station)??'';
        if(excludedRadioFormat(format))return [];
        const result=spring(book,scope.year,{placement:station+' · M-F '+window,group:'Radio',spots:1,gross:0});
        return result.imps?[{station,format,impressions:result.imps,basis:result.basis}]:[];
      }).sort((a,b)=>b.impressions-a.impressions||a.station.localeCompare(b.station));
      return {window,stations:stations.filter((station,index)=>index<6||station.impressions>=1000&&
        /\b(?:news|sports)\b/i.test(station.format))};
    });
    const candidates: Spot[] = cards.flatMap(card => {
      if (card.id.startsWith('saved:') || card.tieredQuote&&card.invalidQuoteDates || (allowed && !allowed.includes(card.medium))) return [];
      const fullFlight=card.tieredQuote===false&&card.publishedRate;
      const quoteStart=fullFlight?flight?.start??null:card.quoteStart??null;
      const quoteEnd=fullFlight?flight?.end??null:card.quoteEnd??null;
      if (quoteStart && quoteEnd && !intersectFlight(flight, quoteStart, quoteEnd)) return [];
      const linked = savedBroadcast.filter(line => identities&&saved
        ? !!card.slotId&&identities.order(line,{orderId:saved.id,revision:saved.revision})?.id===card.slotId
        : !!card.researchRowId&&line.source?.researchRowId===card.researchRowId);
      // A placement can predate slot linking. Exact source matches count for
      // coverage only and never supply proof of a negotiated rate.
      const window = card.medium==='TV' && intersectFlight(flight,quoteStart,quoteEnd);
      const coverage = window && tvCoverage(window,card.days,savedBroadcast.filter(line=>
        line.media==='TV' && (linked.includes(line) ||
          (!!card.researchRowId && line.source?.researchRowId===card.researchRowId))));
      const rateApproval = linked.find(line => {
        const approval = line.rateApproval;
        const proof = approval && approvedRates.get(approval.recordId);
        return (!identities||!!card.researchRowId&&line.source?.researchRowId===card.researchRowId) &&
          proof && proof.lineId === line.id && proof.rate === approval?.rate && coversFlight(flight, proof.start, proof.end);
      })?.rateApproval;
      const priorCpm = card.priorCpm ?? null;
      const {rate,priceConflict,approved:agreed}=campaignPrice(card,agreedRates,rateApproval?.rate);
      const station=callsign(card.station);
      const buyerNotes=review.intelligence.filter(row=>matchesStation(station,row.station))
        .map(row=>row.kind+' · '+row.detail+' ('+row.source+')');
      for(const group of review.packages.filter(p=>p.medium===card.medium&&p.stations.some(s=>matchesStation(station,s)))){
        buyerNotes.push(group.group+' · '+(group.minimum===null?'Check package terms. Historical spend is not a minimum.':
          'Confirm the group stays at or above $'+(group.minimum/100).toFixed(2)+' across all stations.')+' '+group.detail);
      }
      const sameStation=savedBroadcast.filter(l=>l.media===card.medium&&station&&callsign(l.station)===station);
      const oneOffStation=linked.length===1&&sameStation.length===1&&linked[0].quantity===1;
      const savedSpots=linked.length&&linked.every(l=>l.media===card.medium&&l.quantity&&l.rate===rate&&
        rate&&orderLineCharges(l).due===l.quantity*rate)?linked.reduce((n,l)=>n+(l.quantity??0),0):undefined;
      const savedSevenMWF=card.medium==='Radio'&&linked.some(line=>{
        if(orderTime(line.days).days.join()!=='0,2,4')return false;
        if(!line.spotAssignments)return line.spotsPerWeek===7;
        const counts=Object.values(weeklyAssignmentCounts(line.spotAssignments)).filter(Boolean);
        return !line.spotAssignments.pending&&counts.length>0&&counts.every(n=>n===7)&&counts.length*7===line.quantity;
      });
      const book=radioBooks.get(station)??[];
      const radio=card.medium==='Radio'?matchedRadioWindow(radioBooks,scope.year,{...card,rate}):null;
      const tvBook = priorMarch&&matchesPriorMarchTvEvidence(card.ratingDemo,card.book,policy.effective.audience,scope.year);
      const ratingVerified = card.medium==='TV' ? tvBook : Boolean(radio && radio.imps);
      const audience = radio && radio.imps ? radio.imps : card.audience;
      if(!audience)return [];
      const needsNegotiation = !agreed && isNewsOrSports(card);
      const status = card.days.length&&rate!=null&&coversFlight(flight,quoteStart,quoteEnd)?'Eligible':'Review';
      const cpm=rate===null?null:Math.round(rate*1000/audience);
      const pool=history.records.filter(row=>row.payload.media===card.medium&&row.payload.format===card.format).map(row=>row.payload);
      const benchmark=comparableCpm(priorCpm,pool.filter(row=>callsign(row.station)===station&&station!==''),pool);
      const comparable=compareSopPrice({rate,priorRate:card.priorRate??null,cpm:ratingVerified?cpm:null,priorCpm});
      return [{ id:card.id,slotId:card.slotId,quoteRowId:card.researchRowId,station:card.station,program:card.program || card.slot,genre:card.genre,medium:card.medium,slot:card.slot,
        format:card.format??'', days:card.days, start:card.start, end:card.end, audience,
        ...(coverage && {tvCoverage:coverage}),
        rate,cpm, priorRate:card.priorRate??null, priorCpm,
        negotiationRate:null, needsNegotiation, approved:agreed,status,priceConflict,
        ...(savedSpots&&{savedSpots}),...(oneOffStation&&{oneOffStation}),...(savedSevenMWF&&{savedSevenMWF}),
        ...(buyerNotes.length&&{buyerNotes}),
        quoteStart,quoteEnd,source:card.sourceName??'Broadcast research',locator:card.locator??'',
        book:radio && radio.imps?radio.basis:card.book,quality:2,onOrder:!!linked.length,ratingVerified,
        sourceType:card.sourceType,ratingsEvidence:ratingVerified?'Matched':(book.length||card.ratingDemo||card.book)?'Submitted, unsuitable':'No matching submission',
        priceAction:comparable.action,pricingReview:comparable.reason,...(benchmark&&{cpmBenchmark:benchmark}),
        ...(card.onPriorOrder&&{onPriorOrder:true}),
        ...(card.priorRateSource&&{priorRateSource:card.priorRateSource}),
        quotedSpotsPerWeek:card.quotedSpotsPerWeek??null,cpmTargetRate:benchmark&&ratingVerified?Math.floor(benchmark.cents*audience/1000):null }];
    });
    const shortlist=broadcastShortlist(candidates,flight);
    const offers = enabled ? [...(input.media==='Radio'?[]:shortlist.tv),...(input.media==='TV'?[]:shortlist.radio)] :
      rankSpots(candidates.filter(spot=>input.media==='Both'||spot.medium===input.media),15,!!identities);
    const tvNegotiation = enabled ? offers.filter(spot=>spot.medium==='TV'&&isNewsOrSports(spot)) : [];
    const [current, latestCampaign] = await Promise.all([order(),directoryStore.get(campaignKey(campaign.id))]);
    if (current?.id !== saved?.id || current?.revision !== saved?.revision || latestCampaign?.version !== campaign.revision)
      throw new Conflict('Saved campaign or order changed while loading offers. Reopen the planner.');
    const savedLines = savedBroadcast.map(line => ({
      id:line.id,station:line.station,program:line.program,medium:line.media,days:line.days,start:line.start,end:line.end,
      quantity:line.quantity,rate:line.rate,impressions:line.impressions,cost:orderLineCharges(line).due,
      ...(line.media==='TV' && line.spotAssignments && {
        spotsByWeek:weeklyAssignmentCounts(line.spotAssignments),pendingSpots:line.spotAssignments.pending??0,
      }),
    }));
    const {negotiations,needsVerification}=reviewOrderNegotiations(doc,
      history.records.map(row=>({...row.payload,source:row.source_ref})),
      identities&&saved?{catalog:identities,version:{orderId:saved.id,revision:saved.revision}}:undefined);
    return {
      market:{...market,flight,orderRevision:saved?.revision??null}, campaign:{id:campaign.id,revision:campaign.revision,name:campaign.name,year:scope.year},
      media:input.media, offers, tvNegotiation, savedLines, buyingReview:review, weedMan:scope.clientId==='epic3',
      hourlyRadio,
      radioSubmissions:flight&&input.media!=='TV'?radioSubmissions(cards,flight,new Set(offers.map(offer=>offer.id))):[],
      previousBuys:priorPlacements.records.filter(row=>input.media==='Both'||row.payload.media===input.media).map(row=>({
        id:row.id,source:row.source_ref,...row.payload,
      })),
      negotiations,negotiationNeedsVerification:needsVerification, rules:enabled?campaignBuyingRules:[],
      offerRevision:canonicalDigest({offers,tvNegotiation,policy:policy.effective,...(identities&&{slotCatalogRevision:identities.revision})}),
      libraryRevision:library.client?.revision??null, enabled, policy:policy.effective,
      historyAvailable:history.records.length>0,
      priorOrdersAvailable:priorPlacements.records.length>0 || history.records.length>0,
      unavailable:[...(tv.availability!=='available'?['TV']:[]),...(radio.availability!=='available'?['Radio']:[])],
    };
  }

  async mix(input: MarketInput & {
    ids: string[]; flags: Record<string,number>; radioPattern: RadioPattern; radioStrategy: RadioStrategy; radioDayparts?: Record<string,RadioDaypartPlan>; offerRevision: string; orderRevision: number | null; libraryRevision: number | null;
  }) {
    const result = await this.spots(input);
    if (result.market.orderRevision !== input.orderRevision || result.libraryRevision !== input.libraryRevision)
      throw new Conflict('The saved order or published rules changed. Reload offers and review the selection again.');
    if (result.offerRevision !== input.offerRevision)
      throw new Conflict('These offers changed. Reload the market and check your selection again.');
    const visible = new Map([...result.offers,...result.tvNegotiation].map(spot=>[spot.id,spot]));
    const selected = [...new Set(input.ids)].map(id=>visible.get(id));
    check(selected.every(spot=>spot!==undefined), 'One or more offers changed. Reload the market and check your selection.');
    const selectedRadio=new Set(selected.filter(spot=>spot.medium==='Radio').map(spot=>spot.id));
    check(Object.keys(input.radioDayparts??{}).every(id=>selectedRadio.has(id)), 'Choose a daypart plan for a selected radio offer.');
    const flags=Object.fromEntries(selected.flatMap(spot=>!spot.approved&&input.flags[spot.id]>0?[[spot.id,input.flags[spot.id]]]:[]));
    const expandedTv=selected.flatMap(base=>{
      if(base.medium!=='TV'||base.rate===null||!base.ratingVerified||!base.days.length||!callsign(base.station))return [];
      const variants=selected.filter(extra=>extra.id!==base.id&&extra.medium==='TV'&&extra.ratingVerified&&extra.days.length&&
        callsign(extra.station)===callsign(base.station)&&extra.format===base.format&&extra.start===base.start&&extra.end===base.end&&
        extra.days.every(day=>!base.days.includes(day)));
      return variants.flatMap(extra=>{
        const compare=expandedDaysCpm(base.rate!,[{count:base.days.length,impressionsPerSpot:base.audience},
          {count:extra.days.length,impressionsPerSpot:extra.audience}]);
        return compare?[{baseId:base.id,addedId:extra.id,assumedRate:base.rate!,originalCpm:base.cpm,
          expandedCpm:compare.cpmCents,expandedImpressions:Math.round(compare.average)}]:[];
      });
    });
    const mix=planMix(selected,result.market.flight,{
        weedMan:result.weedMan,
        enabled:result.enabled,radioPattern:input.radioPattern,radioStrategy:input.radioStrategy,radioDayparts:input.radioDayparts,flags,
        radioBudget:result.market.radioBudget, minRadioMinutes:Math.max(120,result.policy.minimumRadioMinutes??0),
        minRadioSpots:result.policy.minimumRadioSpotsPerWeek,sarahScheduling:result.enabled,
    });
    // A selected mix can be a subset of the order. Show both amounts, never assume they add.
    const selectedPackages=result.buyingReview.packages.filter(group=>group.medium==='Radio').map(group=>{
      const selectedSpend=mix.recommendations.reduce((sum,recommendation)=>{
        const spot=visible.get(recommendation.spotId);
        if(!spot||spot.medium!=='Radio'||!group.stations.some(s=>matchesStation(spot.station,s)))return sum;
        const retained=recommendation.action==='Keep'&&spot.savedSpots&&spot.rate?spot.savedSpots*spot.rate:0;
        return sum+(recommendation.cost??retained);
      },0);
      return {group:group.group,savedSpend:group.spend,selectedSpend,minimum:group.minimum,
        selectedShortfall:group.minimum===null?null:Math.max(0,group.minimum-selectedSpend)};
    });
    return {
      market:result.market, campaign:result.campaign, publishedRulesRevision:result.libraryRevision, flight:result.market.flight, negotiationTargets:flags,
      rules:result.rules, savedLines:result.savedLines, selected,expandedTv,buyingReview:result.buyingReview,selectedPackages,...mix,
    };
  }
}

import { App } from '@modelcontextprotocol/ext-apps';
import { z } from 'zod/v4';
import type { CampaignScope } from '../../lib/order-assistant/campaign-scope';
import type { CampaignPlanner } from '../../lib/order-assistant/campaign-service';
import { selectedOfferTotal, type MediaFilter, type RadioDaypartPlan, type RadioPattern, type RadioStrategy, type Spot } from '../../lib/order-assistant/campaign-planning';
import {isNewsOrSports} from '../../lib/orders/broadcast-shortlist';
import { defaultCampaignSort, nextCampaignSort, percentageChange, sortCampaignSpots, type CampaignSort, type SortKey } from './campaign-sort';

type Picker = Awaited<ReturnType<CampaignPlanner['picker']>>;
type Offers = Awaited<ReturnType<CampaignPlanner['spots']>>;
type Mix = Awaited<ReturnType<CampaignPlanner['mix']>>;
type Campaign = NonNullable<Picker['campaign']>;
type Selection = { ids: string[]; flags: Record<string,number>; pattern: RadioPattern; strategy?: RadioStrategy; dayparts?: Record<string,RadioDaypartPlan>; media: MediaFilter };
type State = { campaignId: string; regions: string[]; marketIds: string[]; active: string; step: 'regions'|'markets'|'spots'; selections: Record<string,Selection> };
const app = new App({name:'Frankie campaign planner',version:'1.0.0'},{});
const root = document.getElementById('root')!;
const host = (window as Window & {openai?:{widgetState?:State;setWidgetState?:(state:State)=>void}}).openai;
const marketData = new Map<string,Offers>();
const reviews = new Map<string,Mix>();
const tableSorts = new Map<string,CampaignSort>();
let picker: Picker | null = null;
let state: State = { campaignId:'',regions:[],marketIds:[],active:'',step:'regions',selections:{} };
let page: 'offers'|'tv'|'mix' = 'offers';
let busy = false;
let deepLink = '';
let pendingScope: CampaignScope | undefined;
let error = '';
const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const formatNumber = new Intl.NumberFormat('en-US');
const formatMoney = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const count = (n:number|null) => n === null ? 'Needs verification' : formatNumber.format(n);
const currency = (cents:number|null) => cents === null ? '—' : formatMoney.format(cents/100);
const titleCase = (name:string) => name.charAt(0).toUpperCase()+name.slice(1);
const dateRange = (flight:{start:string;end:string}|null) => flight ? flight.start+' to '+flight.end : 'Flight dates needed';
const timeWindow=(spot:Spot)=>spot.start+'-'+spot.end;
const toggle = (items:string[],key:string,checked:boolean) => checked ? [...new Set([...items,key])] : items.filter(id=>id!==key);

function element<K extends keyof HTMLElementTagNameMap>(name:K,text?:string,className?:string) {
  const node = document.createElement(name);
  if (text !== undefined) node.textContent=text;
  if (className) node.className=className;
  return node;
}

function action(text:string, callback:()=>void, style='') {
  const button = element('button',text,style);
  button.type='button';
  button.disabled=busy;
  button.addEventListener('click',callback);
  return button;
}

function checkbox(text:string,checked:boolean,change:(next:boolean)=>void) {
  const label=element('label');
  const input=element('input');
  input.type='checkbox';
  input.checked=checked;
  input.disabled=busy;
  input.addEventListener('change',()=>change(input.checked));
  label.append(input,element('span',text));
  return label;
}

function selection(marketId:string) {
  return state.selections[marketId]??={ids:[],flags:{},pattern:'unconfirmed',media:'Both'};
}

function remember() {
  host?.setWidgetState?.(state);
}

async function call<T>(name:string,args:Record<string,unknown>):Promise<T> {
  const result=await app.callServerTool({name,arguments:args},{timeout:60000});
  if (result.isError || !result.structuredContent) {
    const message = result.content?.find(item=>item.type==='text');
    throw new Error(message?.text??'Final Fore could not load this step.');
  }
  return result.structuredContent as T;
}

async function run(task:()=>Promise<void>, status='Loading from Final Fore…') {
  if (busy) return;
  busy=true;
  error='';
  render(status);
  try { await task(); }
  catch (err) { error=err instanceof Error?err.message:'Final Fore could not load this step.'; }
  finally { busy=false;remember();render();openPendingScope(); }
}

function reset(campaign:Campaign, open:Picker) {
  const stored=host?.widgetState;
  if (!open.scope && !state.campaignId && stored?.campaignId===campaign.id) {
    const regions=new Set(campaign.regions.map(region=>region.id));
    const markets=new Set(campaign.markets.map(market=>market.id));
    state={...stored,regions:stored.regions.filter(id=>regions.has(id)),marketIds:stored.marketIds.filter(id=>markets.has(id))};
    if (!state.marketIds.length) state.step=state.regions.length?'markets':'regions';
    if (!state.marketIds.includes(state.active)) state.active=state.marketIds[0]??'';
    return;
  }
  const regions=open.selectedRegions;
  const marketIds=open.selectedMarkets.filter(id=>campaign.markets.some(market=>market.id===id&&regions.includes(market.region)));
  state={campaignId:campaign.id,regions,marketIds,active:marketIds[0]??'',step:marketIds.length?'spots':regions.length?'markets':'regions',selections:{}};
  page='offers';
  marketData.clear();
  reviews.clear();
  tableSorts.clear();
}

async function openCampaign(id:string) {
  await run(async()=>{
    const result=await call<Picker>('select_campaign_for_planner',{campaign:id});
    if (!result.campaign) throw new Error(result.message??'Choose a campaign.');
    picker=result;
    reset(result.campaign,result);
  });
}

async function loadOffers(marketId:string) {
  const campaign=picker?.campaign;
  if (!campaign) return;
  const chosen=selection(marketId);
  const previous=marketData.get(marketId);
  const data=await call<Offers>('get_campaign_spots',{campaignId:campaign.id,revision:campaign.revision,marketId,media:chosen.media});
  marketData.set(marketId,data);
  if (previous && (previous.market.orderRevision!==data.market.orderRevision || previous.libraryRevision!==data.libraryRevision || previous.offerRevision!==data.offerRevision)) {
    chosen.ids=[];
    chosen.flags={};
    reviews.delete(marketId);
  }
}

function openMarket(id:string) {
  if (id===state.active && marketData.has(id)) return;
  state.active=id;
  page='offers';
  if (marketData.has(id)) { remember();render(); }
  else void run(()=>loadOffers(id));
}

function renderPicker(campaign:Campaign) {
  if (state.step==='regions') {
    const box=element('fieldset');
    box.append(element('legend','Which regions do you want to review?'));
    const grid=element('div',undefined,'checks');
    for (const region of campaign.regions) grid.append(checkbox(titleCase(region.name),state.regions.includes(region.id),checked=>{
      state.regions=toggle(state.regions,region.id,checked);
      remember();
      render();
    }));
    box.append(grid);
    const next=action('Choose markets',()=>{
      state.step='markets';
      state.marketIds=campaign.markets.filter(m=>state.regions.includes(m.region) &&
        (state.marketIds.includes(m.id)||picker?.selectedMarkets.includes(m.id))).map(m=>m.id);
      remember();
      render();
    },'primary');
    next.disabled=busy||!state.regions.length;
    root.append(box,next);
    return;
  }
  const box=element('fieldset');
  box.append(element('legend','Which markets do you want to work with?'));
  const grid=element('div',undefined,'checks');
  for (const market of campaign.markets.filter(m=>state.regions.includes(m.region))) {
    grid.append(checkbox(market.name,state.marketIds.includes(market.id),checked=>{
      state.marketIds=toggle(state.marketIds,market.id,checked);
      remember();
      render();
    }));
  }
  box.append(grid);
  const next=action('Show spots',()=>{
    state.step='spots';
    state.active=state.marketIds.includes(state.active)?state.active:state.marketIds[0];
    page='offers';
    void run(()=>loadOffers(state.active));
  },'primary');
  next.disabled=busy||!state.marketIds.length;
  root.append(box);
  if (!picker?.scope?.region) root.append(action('Back to regions',()=>{state.step='regions';remember();render();}));
  root.append(next);
}

function rateComparison(current:number|null,previous:number|null,year:number,showMissing:boolean) {
  const cell=element('td',currency(current));
  if (previous!==null) cell.append(element('small',year+' '+currency(Math.round(previous)),'prior-price'));
  else if (showMissing) cell.append(element('small',year+' rate unavailable'));
  const change=percentageChange(current,previous);
  if (change!==null) cell.append(element('small',(change>0?'+':'')+change.toFixed(1)+'% vs '+year,'prior-price'));
  return cell;
}

function offerTable(data:Offers,list:Spot[],tv:boolean) {
  const chosen=selection(data.market.id);
  const priorYear=data.campaign.year-1;
  const frame=element('div',undefined,'table-frame');
  const table=element('table');
  table.setAttribute('aria-label',tv?'TV negotiation shortlist':'Top broadcast offers');
  const header=element('tr');
  const sortId=JSON.stringify([data.market.id,chosen.media,tv]);
  let sort=tableSorts.get(sortId)??(data.enabled?undefined:defaultCampaignSort);
  const body=element('tbody');
  const rows=new Map<string,HTMLTableRowElement>();
  const buttons=new Map<SortKey,{button:HTMLButtonElement;arrow:HTMLSpanElement;column:HTMLTableCellElement}>();
  function applySort() {
    for (const spot of sort?sortCampaignSpots(list,sort,chosen):list) {
      const row=rows.get(spot.id);
      if (row) body.append(row); // Reuse each row, preserving its input and disclosure DOM state.
    }
    for (const [key,{button,arrow,column}] of buttons) {
      const active=key===sort?.key;
      button.setAttribute('aria-pressed',String(active));
      arrow.textContent=active?(sort?.direction==='asc'?'↑':'↓'):'↕';
      column.removeAttribute('aria-sort');
    }
    if(sort) buttons.get(sort.key)?.column.setAttribute('aria-sort',sort.direction==='asc'?'ascending':'descending');
  }
  function sortButton(column:HTMLTableCellElement,key:SortKey,label:string,description:string,secondary=false) {
    const button=action(label,()=>{
      sort=nextCampaignSort(sort??{key:'audience',direction:'asc'},key);
      tableSorts.set(sortId,sort);
      applySort();
    },secondary?'column-sort secondary-sort':'column-sort');
    button.setAttribute('aria-label','Sort by '+description);
    button.title='Sort by '+description+'; click again to reverse';
    const arrow=element('span','↕','sort-arrow');
    arrow.setAttribute('aria-hidden','true');
    button.append(arrow);
    buttons.set(key,{button,arrow,column});
    return button;
  }
  const columns:{key:SortKey;label:string;description:string;secondary?:{key:SortKey;label:string;description:string}[]}[]=[
    {key:'pick',label:'Pick',description:'selected spots'},
    {key:'station',label:'Station & time',description:'station and time',secondary:[{key:'priorOrder',label:priorYear+' order',description:priorYear+' order status'}]},
    {key:'audience',label:'Impressions / spot',description:'impressions per spot'},
    {key:'rate',label:'Rate',description:data.campaign.year+' quoted rate',secondary:[
      {key:'priorRate',label:String(priorYear),description:priorYear+' paid rate'},
      {key:'rateChange',label:'Δ%',description:'rate percentage change'}]},
    {key:'cpm',label:'CPM',description:data.campaign.year+' quoted CPM',secondary:[
      {key:'priorCpm',label:String(priorYear),description:priorYear+' paid CPM'},
      {key:'cpmChange',label:'Δ%',description:'CPM percentage change'}]},
    {key:'quality',label:'Quality',description:'quality'},
    {key:'negotiation',label:'Negotiation',description:'proposed negotiation rate'},
  ];
  for (const item of columns) {
    const column=element('th');
    column.scope='col';
    column.append(sortButton(column,item.key,item.label,item.description));
    if (item.secondary) {
      const secondary=element('div',undefined,'secondary-sorts');
      for (const sub of item.secondary) secondary.append(sortButton(column,sub.key,sub.label,sub.description,true));
      column.append(secondary);
    }
    header.append(column);
  }
  const head=element('thead');
  head.append(header);
  for (const spot of list) {
    const row=element('tr');
    const pick=element('input');
    pick.type='checkbox';
    pick.checked=chosen.ids.includes(spot.id);
    pick.disabled=busy;
    pick.setAttribute('aria-label','Select '+spot.station+' '+spot.program);
    pick.addEventListener('change',()=>{
      chosen.ids=toggle(chosen.ids,spot.id,pick.checked);
      reviews.delete(data.market.id);
      remember();
      render();
      root.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach(input=>{
        if (input.getAttribute('aria-label')===pick.getAttribute('aria-label')) input.focus();
      });
    });
    const checkCell=element('td');
    checkCell.append(pick);
    const identity=element('td');
    identity.append(element('strong',spot.station+' · '+spot.program),
      element('small',[spot.medium,spot.slot,spot.format,spot.onOrder?'On saved order':'',spot.status,spot.ratingVerified?'':'Ratings need verification'].filter(Boolean).join(' · ')));
    const source=element('details');
    const summary=element('summary','Quote details');
    source.append(summary,element('small',[spot.source,spot.locator,spot.book,dateRange(spot.quoteStart&&spot.quoteEnd?
      {start:spot.quoteStart,end:spot.quoteEnd}:null)].filter(Boolean).join(' · ')));
    if(spot.ratingsEvidence)source.append(element('small','Ratings · '+spot.ratingsEvidence));
    if(spot.sourceType==='Radio rate card')source.append(element('small','Rate card. Confirm flight inventory with the rep.'));
    if(spot.cpmBenchmark)source.append(element('small',spot.cpmBenchmark.basis+' · '+currency(spot.cpmBenchmark.cents)+' CPM'));
    if(spot.pricingReview)source.append(element('small',spot.pricingReview));
    if (spot.onPriorOrder) identity.append(element('span',priorYear+' order','prior-order'));
    if (spot.priorRateSource) source.append(element('small',priorYear+' order · '+spot.priorRateSource));
    identity.append(source);
    const quality=element('td','★'.repeat(spot.quality)+'☆'.repeat(3-spot.quality),'stars');
    quality.setAttribute('aria-label',spot.quality+' of 3, workbook default');
    const negotiate=element('td');
    if (spot.approved) negotiate.append(element('span','Agreed','ok'));
    else {
      const label=element('label',undefined,'target');
      const amount=element('input');
      amount.type='number';
      amount.min='0';
      amount.max='1000000';
      amount.step='0.01';
      amount.placeholder='—';
      amount.value=chosen.flags[spot.id]>0?(chosen.flags[spot.id]/100).toFixed(2):'';
      amount.setAttribute('aria-label','Proposed rate per spot for '+spot.station+' '+spot.program);
      amount.disabled=busy;
      const marker=element('small',isNewsOrSports(spot)||Number(amount.value)>0?'Negotiate':'','negotiation-flag');
      amount.addEventListener('change',()=>{
        if (!amount.reportValidity()) return;
        chosen.flags[spot.id]=Math.round(Number(amount.value)*100);
        marker.textContent=chosen.flags[spot.id]||isNewsOrSports(spot)?'Negotiate':'';
        reviews.delete(data.market.id);
        remember();
      });
      label.append(element('span','$'),amount);
      negotiate.append(label,marker);
    }
    if (spot.quotedSpotsPerWeek!==null) identity.append(element('small','Quote lists '+spot.quotedSpotsPerWeek+' per week'));
    row.append(checkCell,identity,element('td',count(spot.audience)),rateComparison(spot.rate,spot.priorRate,priorYear,!!spot.onPriorOrder),
      rateComparison(spot.cpm,spot.priorCpm,priorYear,false),quality,negotiate);
    rows.set(spot.id,row);
  }
  table.append(head,body);
  applySort();
  frame.append(table);
  return frame;
}

function renderMix(mix:Mix) {
  const list=element('ul',undefined,'mix');
  for (const recommendation of mix.recommendations) {
    const spot=mix.selected.find(row=>row?.id===recommendation.spotId);
    if (!spot) continue;
    const row=element('li');
    row.append(element('strong',recommendation.action+' · '+spot.station+' · '+spot.program));
    if (recommendation.days) row.append(element('p',recommendation.days.map(day=>days[day]).join(', ')+' · '+
      recommendation.perDay+' per day · '+recommendation.total+' spots · '+currency(recommendation.cost??null)+' · '+
      count(recommendation.impressions??null)+' estimated impressions'));
    row.append(element('small',recommendation.reason));
    list.append(row);
  }
  root.append(element('h2',mix.market.name+' proposed mix'),list);
  if(mix.expandedTv?.length){
    const expanded=element('details');
    expanded.append(element('summary','Expanded TV day comparisons'));
    for(const entry of mix.expandedTv){
      const base=mix.selected.find(spot=>spot?.id===entry.baseId), added=mix.selected.find(spot=>spot?.id===entry.addedId);
      if(base&&added)expanded.append(element('p',base.station+' · '+base.slot+' + '+added.slot+' · '+
        currency(entry.originalCpm)+' → '+currency(entry.expandedCpm)+' CPM at '+currency(entry.assumedRate)+' per spot. Confirm the expanded rate.'));
    }
    root.append(expanded);
  }
  if (mix.radioCost) root.append(element('p','Proposed radio spend '+currency(mix.radioCost)+
    (mix.radioBudget===null?' · Allocation needs verification':' of '+currency(mix.radioBudget))));
  if (mix.savedLines.length) {
    const saved=element('details');
    saved.append(element('summary','Current saved broadcast placements'));
    const rows=element('ul');
    for (const line of mix.savedLines) rows.append(element('li',[line.station,line.program,line.days,
      line.quantity===null?'Spot count needed':line.quantity+' spots'].join(' · ')));
    saved.append(rows);
    root.append(saved);
  }
}

async function review() {
  const campaign=picker?.campaign;
  if (!campaign) return;
  await run(async()=>{
    const ready=state.marketIds.filter(id=>selection(id).ids.length);
    const results:Mix[]=[];
    for (const marketId of ready) {
      const chosen=selection(marketId);
      const data=marketData.get(marketId);
      if (!data) continue;
      const visible=[...data.offers,...data.tvNegotiation];
      const flags=Object.fromEntries(chosen.ids.flatMap(id=>{
        const spot=visible.find(offer=>offer.id===id);
        const amount=spot?.approved?0:chosen.flags[id]??spot?.negotiationRate??0;
        return amount>0?[[id,amount]]:[];
      }));
      const radioDayparts=Object.fromEntries(visible.flatMap(spot=>{
        const plan=chosen.dayparts?.[timeWindow(spot)];
        return spot.medium==='Radio'&&plan&&chosen.ids.includes(spot.id)?[[spot.id,plan]]:[];
      }));
      results.push(await call<Mix>('review_campaign_mix',{
        campaignId:campaign.id,marketId,revision:campaign.revision,media:chosen.media,ids:chosen.ids,flags,radioPattern:chosen.pattern,radioStrategy:chosen.strategy??'standard',radioDayparts,
        offerRevision:data.offerRevision,orderRevision:data.market.orderRevision,libraryRevision:data.libraryRevision,
      }));
    }
    for (const mix of results) reviews.set(mix.market.id,mix);
    if (!reviews.has(state.active)&&results[0]) state.active=results[0].market.id;
    page='mix';
  },'Reviewing selected spots…');
}

async function discuss(mix:Mix) {
  await run(async()=>{
    await app.updateModelContext({structuredContent:{campaignMix:mix}});
    const result=await app.sendMessage({role:'user',content:[{type:'text',
      text:'Review the selected spots and draft mix for '+mix.market.name+'. Explain which ones to keep or hold, what needs negotiation, and where the schedule leaves gaps. Leave the saved order as it is.'}]});
    if (result.isError) throw new Error('ChatGPT could not open the review in this conversation.');
  });
}

async function askAboutMarket(data:Offers) {
  await run(async()=>{
    const {id:campaignId,revision}=data.campaign;
    const {id:marketId,region,orderRevision}=data.market;
    await app.updateModelContext({structuredContent:{campaignId,revision,marketId,region,orderRevision}});
    const message=await app.sendMessage({role:'user',content:[{type:'text',
      text:'Frankie, help me review the saved '+data.market.name+' order for '+data.campaign.name+
        '. Use get_campaign_spots with campaignId '+campaignId+', revision '+revision+' and marketId '+marketId+
        '. Explain which saved rates need negotiation, using the published client rules. Leave the saved order as it is.'}],
      ...(app.getHostCapabilities()?.experimental?.['openai/message']&&{_meta:{'openai/message':{target:'new',send:false}}})});
    if (message.isError) throw new Error('ChatGPT could not open a conversation for this market.');
  });
}

function changeCampaign() {
  if (picker) picker={...picker,campaign:null};
  render();
}

function marketSwitcher(campaign:Campaign) {
  const nav=element('nav',undefined,'market-nav');
  nav.setAttribute('aria-label','Selected markets');
  for (const market of campaign.markets.filter(item=>state.marketIds.includes(item.id))) {
    const selected=selection(market.id).ids.length;
    const button=action(market.name+(selected?' ('+selected+')':''),()=>{
      if (page==='mix' && reviews.has(market.id)) { state.active=market.id;remember();render(); }
      else openMarket(market.id);
    });
    button.setAttribute('aria-pressed',String(market.id===state.active));
    nav.append(button);
  }
  return nav;
}

function renderSpots() {
  const data=marketData.get(state.active);
  if (!data) {
    if (!busy && state.active) root.append(action('Load market',()=>{void run(()=>loadOffers(state.active));}));
    return;
  }
  const chosen=selection(data.market.id);
  const toolbar=element('div',undefined,'offer-toolbar');
  const controls=element('div',undefined,'offer-toolbar-group');
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','Offer views');
  const filter=element('select');
  filter.setAttribute('aria-label','Media');
  for (const item of ['Both','TV','Radio'] as const) {
    const option=element('option',item==='Both'?'TV and radio':item);
    option.value=item;
    filter.append(option);
  }
  filter.value=chosen.media;
  filter.disabled=busy;
  filter.onchange=()=>{
    chosen.media=filter.value as MediaFilter;
    chosen.ids=[];
    reviews.delete(data.market.id);
    page='offers';
    void run(()=>loadOffers(state.active));
  };
  const offers=action('Ranked spots',()=>{page='offers';render();});
  const tv=action('TV negotiation',()=>{page='tv';render();});
  const draft=action('Proposed mix',()=>{page='mix';render();});
  for (const [button,tab] of [[offers,'offers'],[tv,'tv'],[draft,'mix']] as const) button.setAttribute('aria-pressed',String(page===tab));
  controls.append(filter,offers);
  if (data.enabled && chosen.media!=='Radio') controls.append(tv);
  if (reviews.has(data.market.id)) controls.append(draft);
  const actions=element('div',undefined,'offer-toolbar-group offer-toolbar-actions');
  actions.setAttribute('role','group');
  actions.setAttribute('aria-label','Market actions');
  const scope=picker?.scope;
  if (!scope) actions.append(action('Change campaign',changeCampaign));
  if (!scope?.marketId) actions.append(action(scope?.region?'Change markets':'Change regions or markets',()=>{
    state.step=scope?.region?'markets':'regions';remember();render();
  }));
  actions.append(action('Refresh offers',()=>{void run(()=>loadOffers(data.market.id));}));
  if (scope) actions.append(action('Ask Frankie about '+data.market.name,()=>{void askAboutMarket(data);}));
  toolbar.append(controls,actions);
  root.append(toolbar);
  if (!data.enabled) root.append(element('p','This client has no published broadcast spot-planning rules. Offers are available for review.','notice'));
  if (!data.priorOrdersAvailable) root.append(element('p','Verified '+(data.campaign.year-1)+' order history is unavailable for this market.','muted'));
  if (data.unavailable.length) root.append(element('p',data.unavailable.join(' and ')+' quote records are unavailable.','notice'));
  if (page==='mix') {
    const mix=reviews.get(data.market.id);
    if (mix) { renderMix(mix);root.append(action('Discuss this mix with Frankie',()=>{void discuss(mix);},'primary')); }
    return;
  }
  const list=page==='tv'?data.tvNegotiation:data.offers;
  root.append(element('h2',page==='tv'?'Top TV news and sports for negotiation':'Top spots by estimated impressions'));
  if (data.enabled) root.append(element('p',page==='tv'?
    'Confirm the live airing, ratings and agreed rate before comparing buys.':
    'News and sports first by impressions per spot, with up to 15 TV and 10 radio spots.','muted'));
  if (list.length) root.append(offerTable(data,list,page==='tv'));
  else root.append(element('p',data.market.flight?'No matching broadcast offers were found.':'Add flight dates in Final Fore to compare applicable quotes.'));
  if(data.previousBuys?.length){
    const history=element('details');
    const rows=element('ul');
    for(const buy of data.previousBuys)rows.append(element('li',`${buy.station} · ${buy.program} · ${buy.source}`));
    history.append(element('summary','Prior-year buys ('+data.previousBuys.length+')'),rows);
    root.append(history);
  }
  if(page==='offers'&&data.radioSubmissions?.length){
    const submissions=element('details');
    const rows=element('ul');
    for(const row of data.radioSubmissions){
      const dates=row.quoteStart&&row.quoteEnd?dateRange({start:row.quoteStart,end:row.quoteEnd}):'Quote dates to confirm';
      const audience=row.audience===null?'':count(row.audience)+' '+row.audienceMetric+' · '+row.basis;
      const item=element('li',[row.station,row.daypart,row.duration,currency(row.rate),dates,audience,row.sourceName].filter(Boolean).join(' · '));
      if(row.reasons.length)item.append(element('p',row.reasons.join(' '),'muted'));
      rows.append(item);
    }
    submissions.append(element('summary','Radio submissions ('+data.radioSubmissions.length+')'),rows);
    root.append(submissions);
  }
  if(data.hourlyRadio?.some(hour=>hour.stations.length)){
    const ranker=element('details');
    const rows=element('ul');
    for(const hour of data.hourlyRadio)rows.append(element('li',hour.window+' · '+(hour.stations.map(station=>
      `${station.station} ${count(station.impressions)} (${station.basis})`).join(' · ')||'No matched hourly evidence')));
    ranker.append(element('summary','Radio station ranks by hour'),rows);
    root.append(ranker);
  }
  const footer=element('div',undefined,'controls');
  const selectedRadio=data.offers.filter(spot=>spot.medium==='Radio'&&chosen.ids.includes(spot.id));
  const radioDayparts=new Map(selectedRadio.map(spot=>[timeWindow(spot),spot.slot]));
  for (const [key,window] of radioDayparts) {
    const plan=chosen.dayparts?.[key]??{pattern:chosen.pattern,strategy:chosen.strategy??'standard'};
    const controls=element('fieldset');
    controls.append(element('legend','Radio · '+window));
    const change=(next:RadioDaypartPlan)=>{
      (chosen.dayparts??={})[key]=next;
      reviews.delete(data.market.id);
      remember();
      render();
    };
    const patternLabel=element('label','Ratings and CPM ');
    const pattern=element('select');
    for (const [value,name] of [['unconfirmed','Compare stations first'],['dominant','Clear ratings leader with a good CPM'],['fragmented','Several stations with similar ratings and good CPMs']]) {
      const option=element('option',name);
      option.value=value;
      pattern.append(option);
    }
    pattern.value=plan.pattern;
    pattern.disabled=busy;
    pattern.onchange=()=>change({...plan,pattern:pattern.value as RadioPattern});
    patternLabel.append(pattern);
    const strategyLabel=element('label','Radio frequency ');
    const strategy=element('select');
    for (const [value,name] of [['standard','Standard'],['presence','One per weekday'],['stronger','Stronger fragmented option']]) {
      const option=element('option',name);
      option.value=value;
      strategy.append(option);
    }
    strategy.value=plan.strategy;
    strategy.disabled=busy;
    strategy.onchange=()=>change({...plan,strategy:strategy.value as RadioStrategy});
    strategyLabel.append(strategy);
    controls.append(patternLabel,strategyLabel);
    footer.append(controls);
  }
  const total=state.marketIds.reduce((sum,id)=>sum+selection(id).ids.length,0);
  const button=action('Review '+total+' selected '+(total===1?'spot':'spots'),()=>{void review();},'primary');
  button.disabled=busy||total===0;
  footer.append(button);
  root.append(footer);
  if (data.rules.length) {
    const details=element('details');
    const rules=element('ul');
    for (const rule of data.rules) rules.append(element('li',rule));
    details.append(element('summary','Published buying rules'),rules);
    root.append(details);
  }
}

function renderBudget(campaign:Campaign) {
  const market=campaign.markets.find(row=>row.id===state.active);
  const budget=market?.budget;
  const data=marketData.get(state.active);
  const selected=selectedOfferTotal(
    state.selections[state.active]?.ids??[],
    data ? [...data.offers,...data.tvNegotiation] : [],
  );
  const amount=(value:number|null|undefined)=>value==null?'?':currency(value);
  const selectedAmount=selected.unpriced && !selected.priced ? '?' :
    currency(selected.amount)+(selected.unpriced?' + ?':'');
  const table=element('table',undefined,'market-budget');
  const caption=element('caption',market?market.name+' budget':'Market budget');
  if (budget?.sharedWith) caption.append(element('small','Shared with '+budget.sharedWith));
  table.append(caption);
  const head=element('thead');
  const headings=element('tr');
  for (const label of ['', 'Budgeted', 'Selected']) {
    const column=element('th',label);
    column.scope='col';
    if (label==='Selected') column.append(element('small','One spot per pick'));
    headings.append(column);
  }
  head.append(headings);
  table.append(head);
  const rows=element('tbody');
  for (const [label,budgeted,selectionAmount] of [
    ['Total',amount(budget?.allocation),selectedAmount],
    ['Broadcast',amount(budget?.broadcast),selectedAmount],
    ['Digital',amount(budget?.digital),currency(0)],
  ]) {
    const row=element('tr');
    const title=element('th',label);
    title.scope='row';
    row.append(title);
    for (const value of [budgeted,selectionAmount]) {
      const cell=element('td',value);
      if (value.includes('?')) cell.setAttribute('title',value==='?'?'Amount unavailable':'Includes unpriced placements');
      row.append(cell);
    }
    rows.append(row);
  }
  table.append(rows);
  return table;
}

function render(status='Loading from Final Fore…') {
  root.replaceChildren();
  const header=element('header',undefined,'planner-header');
  const identity=element('div',undefined,'planner-identity');
  identity.append(element('h1',picker?.campaign?.name??'Campaign planner'));
  const campaign=picker?.campaign;
  const onSpots=campaign && state.step==='spots';
  const scope=picker?.scope;
  const market=campaign?.markets.find(row=>row.id===state.active);
  if (onSpots && market) {
    identity.append(element('p','Working in '+market.name+' · '+market.region,'muted'));
    const data=marketData.get(market.id);
    const revision=data ? (data.market.orderRevision===null?' · No saved market order':' · Saved order revision '+data.market.orderRevision) : '';
    identity.append(element('p',dateRange(data?.market.flight??market.flight)+revision,'muted'));
    if (state.marketIds.length>1) identity.append(marketSwitcher(campaign));
  } else {
    if (scope?.region) identity.append(element('p','Working in '+scope.region,'muted'));
    if (campaign && !scope) identity.append(action('Change campaign',changeCampaign));
  }
  header.append(identity);
  if (onSpots) header.append(renderBudget(campaign));
  root.append(header);
  if (busy) {
    const feedback=element('p',status,'notice');
    feedback.setAttribute('role','status');
    root.append(feedback);
  }
  if (error) {
    const feedback=element('p',error,'notice error');
    feedback.setAttribute('role','alert');
    root.append(feedback);
  }
  if (!picker) return;
  if (!picker.campaign) {
    if (picker.message) root.append(element('p',picker.message));
    if (!picker.campaigns.length) { root.append(element('p','No broadcast campaigns are available.'));return; }
    const list=element('div',undefined,'checks');
    for (const campaign of picker.campaigns) list.append(action(campaign.name,()=>{void openCampaign(campaign.id);}));
    root.append(list);
  } else if (state.step==='spots') renderSpots();
  else renderPicker(picker.campaign);
}

function openPendingScope() {
  if (busy || !pendingScope) return;
  const scope=pendingScope;
  pendingScope=undefined;
  picker=null;
  void run(async()=>{
    const initial=await call<Picker>('select_campaign_for_planner',{scope});
    if (!initial.campaign || !initial.scope) throw new Error('This campaign scope is unavailable.');
    picker=initial;
    reset(initial.campaign,initial);
    render();
    if (state.step==='spots' && state.active) await loadOffers(state.active);
  });
}

function openLink(raw:unknown) {
  if (typeof raw!=='string' || raw===deepLink) return;
  const url=new URL(raw,'https://final-fore.invalid');
  const campaignId=url.searchParams.get('campaignId');
  if (url.pathname!=='/campaign-planner' || !campaignId) return;
  deepLink=raw;
  pendingScope={campaignId,region:url.searchParams.get('region')??undefined,marketId:url.searchParams.get('marketId')??undefined};
  openPendingScope();
}

app.setNotificationHandler(z.object({method:z.literal('openai/notifications/navigate'),params:z.object({url:z.string()})}),
  notification=>openLink(notification.params.url));
function openHostLink(context: ReturnType<typeof app.getHostContext>) {
  const link=context?.['openai/deepLink'];
  if (link && typeof link==='object' && 'url' in link) openLink(link.url);
}
app.onhostcontextchanged=openHostLink;
app.ontoolresult=event=>{
  if (deepLink) return;
  if (event.isError) {
    error=event.content?.find(item=>item.type==='text')?.text??'Could not open the campaign planner.';
    render();
    return;
  }
  const initial=event.structuredContent as Picker|undefined;
  if (!initial?.campaigns) return;
  picker=initial;
  if (initial.campaign) reset(initial.campaign,initial);
  render();
  if (initial.campaign && state.step==='spots' && state.active && !marketData.has(state.active)) void run(()=>loadOffers(state.active));
};
app.connect().then(()=>openHostLink(app.getHostContext())).catch(err=>{error=String(err);render();});

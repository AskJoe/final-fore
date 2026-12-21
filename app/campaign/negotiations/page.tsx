import {Suspense} from 'react';
import { notFound, redirect } from 'next/navigation';
import AppSidebar from '@/app/research/_components/AppSidebar';
import { AccessError } from '@/lib/access';
import { loginPath } from '@/lib/login-errors';
import { CampaignPlanner } from '@/lib/order-assistant/campaign-service';
import { frankieHref, negotiationHref } from '@/lib/order-assistant/campaign-scope';
import { readBroadcastSlotIdentities } from '@/lib/orders/broadcast-slot-store';
import { marketOrderKey } from '@/lib/orders/market-order';
import { reviewOrderNegotiations } from '@/lib/orders/negotiations';
import { orderRuntime } from '@/lib/orders/runtime';
import type { OrderDocument } from '@/lib/orders/store';
import { verifiedBroadcastHistory, type VerifiedInput } from '@/lib/orders/verified-inputs';
import CampaignHeader from '../CampaignHeader';
import type { CampaignSearchParams } from '../CampaignOrdersPage';
import {pilotCampaign} from '../workbook/hosted';
import MidShortlist from './MidShortlist';
import '@/app/research/research.css';
import './negotiations.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Rate Negotiations | Final Fore' };

const currency = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
const count = new Intl.NumberFormat('en-US');
const money = (value: number | null) => value === null ? '—' : currency.format(value / 100);
const number = (value: number | null) => value === null ? '—' : count.format(value);

export default async function NegotiationsPage({searchParams}: {searchParams: CampaignSearchParams}) {
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === 'string' ? params[key] : undefined;
  const campaignId = value('campaignId');
  if (!campaignId) notFound();

  const runtime = await orderRuntime().catch(error => {
    if (error instanceof AccessError) redirect(loginPath(error));
    throw error;
  });
  const {campaign} = await new CampaignPlanner(runtime).picker({campaign:campaignId});
  if (campaign?.id !== campaignId) notFound();

  const marketId = value('marketId');
  const regionId = value('region');
  const market = campaign.markets.find(row => row.id === marketId);
  const region = campaign.regions.find(row => row.id === (regionId ?? market?.region));
  if ((marketId && !market) || (regionId && !region) || (market && market.region !== region?.id)) notFound();

  const selected = market ? [market] : region ? campaign.markets.filter(row => row.region === region.id) : [];
  const midShortlist=campaignId===pilotCampaign&&region?.id==='Mid';
  const marketKeys = new Map(selected.map(row => [marketOrderKey(campaign.clientId,campaign.year,row.id),row]));
  const query = new URLSearchParams({campaignId,clientId:campaign.clientId,year:String(campaign.year),workflow:'broadcast'});
  const scoped = {campaignId,region:region?.id,marketId:market?.id};
  const [orders, history] = !midShortlist&&selected.length ? await Promise.all([
    runtime.admin.from('ff_order_drafts').select('id,origin_key,market_ids,revision,document')
      .eq('client_id',campaign.clientId).eq('year',campaign.year).eq('workflow','broadcast')
      .in('origin_key',[...marketKeys.keys()]).throwOnError().then(result => result.data ?? []),
    verifiedBroadcastHistory(runtime.admin,campaign.clientId,campaign.year-1,selected.map(row => row.id)),
  ]) : [[], new Map<string,VerifiedInput<'past-broadcast'>[]>()] as const;

  const byMarket = new Map((await Promise.all(orders.map(async order => {
    const key = order.origin_key ? marketKeys.get(order.origin_key) : undefined;
    const document = order.document as OrderDocument;
    if (!key) return null;
    if (order.market_ids.length !== 1 || order.market_ids[0] !== key.id ||
        document.lines.some(line => line.marketId !== key.id)) throw Error('The saved order does not match its campaign market.');
    const rates = history.get(key.id) ?? [];
    const catalog=await readBroadcastSlotIdentities(runtime.admin,{clientId:campaign.clientId,marketId:key.id},rates);
    const identity=catalog?{catalog,version:{orderId:order.id,revision:order.revision}}:undefined;
    const {negotiations,needsVerification}=reviewOrderNegotiations(document,rates.map(row => ({...row.payload,source:row.source_ref})),identity);
    return [key.id,{order,lines:negotiations,needsVerification}] as const;
  }))).filter(entry=>entry!==null));
  const open = selected.reduce((total,row) => total + (byMarket.get(row.id)?.lines.length ?? 0),0);
  const toVerify = selected.reduce((total,row) => total + (byMarket.get(row.id)?.needsVerification.length ?? 0),0);

  return <><AppSidebar current="campaign"/><div className="research-app">
    <main className="research-main campaign-calendar-main">
      <CampaignHeader title={campaign.name} scope={query} current="negotiations" negotiationScope={scoped}/>
      <div className="ff-negotiation-heading">
        <h2>{market?.name ?? region?.name ?? 'Campaign'} negotiations</h2>
        <a className="ff-ask-frankie" href={frankieHref(scoped)} target="_blank" rel="noreferrer">Ask Frankie</a>
      </div>
      <nav className="ff-negotiation-tabs" aria-label="Regional negotiations">
        {campaign.regions.map(item=><a key={item.id} aria-current={!market && region?.id===item.id?'page':undefined}
          href={negotiationHref({campaignId,region:item.id})}>{item.name}</a>)}
      </nav>
      {!region && <p>Choose a region to view its saved order rates.</p>}
      {midShortlist&&<Suspense fallback={<p role="status">Loading Mid negotiation picks…</p>}>
        <MidShortlist campaignId={campaignId} year={campaign.year} marketIds={selected.map(item=>item.id)} orderQuery={query.toString()}/>
      </Suspense>}
      {region&&!midShortlist&&<p>{open} {open===1?'rate needs':'rates need'} negotiation · {toVerify} {toVerify===1?'line needs':'lines need'} verification across {selected.length} {selected.length===1?'market':'markets'} · Compared with verified {campaign.year-1} paid rates</p>}
      {!midShortlist&&selected.map(item => {
        const entry = byMarket.get(item.id);
        const orderUrl = '/campaign/orders?'+new URLSearchParams({...Object.fromEntries(query),marketId:item.id,
          workbook:'1'});
        return <section className="ff-negotiation-market" key={item.id} aria-label={item.name+' negotiation details'}>
          <h3>{market ? <a href={orderUrl}>Market order</a> :
            <a href={negotiationHref({campaignId,region:item.region,marketId:item.id})}>{item.name}</a>}
            {entry && <small>Saved revision {entry.order.revision}</small>}
          </h3>
          {!entry ? <p>No saved market order.</p> : !history.has(item.id) ? <p>No verified prior-year paid rates for this market.</p> :
            !entry.lines.length ? <p>No higher rates identified from comparable saved broadcast lines.</p> :
              <div className="ff-negotiation-grid" tabIndex={0} role="region" aria-label={item.name+' rates to negotiate'}>
                <table><thead><tr>{['Station and program','Run days and flight','Spots','Impressions','Current rate','Prior paid / target','Increase per spot','Current CPM','Prior CPM','Source']
                  .map(label=><th key={label} scope="col">{label}</th>)}</tr></thead>
                  <tbody>{entry.lines.map(line => <tr key={line.id}>
                    <th scope="row">{line.station} · {line.program}<small>{line.medium} · {line.format || 'Format unavailable'}</small></th>
                    <td>{line.days || 'Run days unavailable'}<small>{line.slot !== line.program ? line.slot+' · ' : ''}{[line.start,line.end].filter(Boolean).join(' to ') || 'Flight unavailable'}</small></td>
                    <td>{number(line.spots)}</td><td>{number(line.impressions)}</td>
                    <td>{money(line.rate)}</td><td>{money(line.priorRate)}</td><td className="ff-rate-increase">+{money(line.difference)}</td>
                    <td>{money(line.cpm)}</td><td>{money(line.priorCpm === null ? null : Math.round(line.priorCpm))}</td>
                    <td>{line.priorSource || 'Verified prior order'}{line.quoteSource && <small>{line.quoteSource} {line.quoteLocator}</small>}</td>
                  </tr>)}</tbody>
                </table>
              </div>}
          {!!entry?.needsVerification.length && <details className="ff-negotiation-verification">
            <summary>{entry.needsVerification.length} {entry.needsVerification.length===1?'line needs':'lines need'} verification</summary>
            <ul>{entry.needsVerification.map(line => <li key={line.id}>{line.station} · {line.program} · {line.reason}</li>)}</ul>
          </details>}
        </section>;
      })}
    </main>
  </div></>;
}

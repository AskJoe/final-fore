import { notFound, redirect } from 'next/navigation';
import { z } from 'zod/v4';
import AppSidebar from '@/app/research/_components/AppSidebar';
import { AccessError, requireMember } from '@/lib/access';
import { MARKETS } from '@/lib/domain/catalogs';
import { loginPath } from '@/lib/login-errors';
import { MarketOrderAssistant } from '@/lib/order-assistant/service';
import { loadDigitalPerformance } from '@/lib/orders/digital-performance';
import { orderRuntime } from '@/lib/orders/runtime';
import { StorageError } from '@/lib/store';
import type { CampaignSearchParams } from '../CampaignOrdersPage';
import '@/app/research/research.css';
import '@/app/orders/orders.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Digital performance | Final Fore Media' };
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });
const display = (value: number | null) => value === null ? '—' : number.format(value);
const periodSchema = z.object({ from: z.iso.date().optional(), through: z.iso.date().optional() })
  .refine(({ from, through }) => !from || !through || from <= through);

function Review({entries}: {entries: {week: string; reason: string; reported: number | null; source: {url: string}}[]}) {
  if (!entries.length) return null;
  return <details><summary>{entries.length} to verify</summary>
    {entries.map(entry => <p key={entry.source.url}>
      <a href={entry.source.url}>{entry.week} · {display(entry.reported)}</a><small>{entry.reason}</small>
    </p>)}
  </details>;
}

export default async function DigitalPerformancePage({ searchParams }: { searchParams: CampaignSearchParams }) {
  const { id, from, through, back: origin } = await searchParams;
  const member = await requireMember().catch(error => {
    if (error instanceof AccessError) redirect(loginPath(error));
    throw error;
  });
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) notFound();

  const runtime = await orderRuntime(member);
  const order = await new MarketOrderAssistant(runtime).order(id).catch(error => {
    if (error instanceof AccessError && error.status === 404) notFound();
    throw error;
  });
  if (order.marketIds.length !== 1 || order.clientId !== 'epic3' || order.workflow !== 'broadcast') notFound();
  const marketId = order.marketIds[0];
  const period = periodSchema.safeParse({ from: from || undefined, through: through || undefined });
  const performance = period.success
    ? await loadDigitalPerformance(runtime.admin, { clientId: order.clientId, marketId, orderYear: order.year }, period.data)
      .catch(error => { if (error instanceof StorageError) return null; throw error; })
    : null;
  const rows = performance?.rows ?? [];
  const back = new URLSearchParams({ id, section: 'digital', clientId: order.clientId, marketId, year: String(order.year) });

  return <>
    <AppSidebar current="campaign" />
    <div className="research-app">
      <main className="research-main campaign-calendar-main">
        <section className="orders-workspace">
          <header className="campaign-calendar-heading">
            <h1>Digital performance</h1>
            {origin === 'workbook'
              ? <a className="ow-link" href={'/campaign/workbook?market=' + encodeURIComponent(marketId)}>Back to campaign orders</a>
              : <a className="ow-link" href={'/campaign/orders?' + back}>Back to Digital order</a>}
          </header>
          <p>{String(MARKETS[marketId]?.name ?? marketId)} · {order.year} order · Revision {order.revision}</p>
          <form method="get" className="ow-bar ow-compact" aria-label="Filter performance by date">
            <input type="hidden" name="id" value={id} />
            {origin === 'workbook' && <input type="hidden" name="back" value="workbook" />}
            <label>From <input type="date" name="from" defaultValue={period.data?.from} /></label>
            <label>Through <input type="date" name="through" defaultValue={period.data?.through} /></label>
            <button type="submit">Show complete weeks</button>
          </form>
          {!period.success && <p className="ow-feedback" role="alert">Enter valid dates with the end date on or after the start date.</p>}
          {period.success && !performance && <p role="alert">The reporting data could not be loaded. Please try again later.</p>}
          {performance && (rows.length === 0 ? <p className="ow-empty">No local results for complete weeks in this date range. Missing results do not establish zero leads.</p> : <>
            <p>Historical market boundaries may differ from this order. Totals exclude values marked for review. A dash means no usable measurement. Rates use only weeks with a lead count and positive impressions.</p>
            <div className="ow-table-viewport">
              <table className="ow-table" aria-label="Historical digital performance">
                <thead><tr>
                  <th scope="col">Channel</th><th scope="col">Reported weeks</th><th scope="col">Impressions</th>
                  <th scope="col">Website sessions</th><th scope="col">Form-fill leads</th>
                  <th scope="col">Leads per million impressions</th><th scope="col">Source</th>
                </tr></thead>
                <tbody>{rows.map(row => <tr key={row.source.url + row.marketLabel + row.channel}>
                  <th scope="row">{row.channel}{row.vendor && <small>{row.vendor}</small>}<small>{row.marketLabel} · {row.year}</small>
                    {row.sourceChannel !== row.channel && <small>{row.sourceChannel}</small>}</th>
                  <td>{row.firstWeek} to {row.lastWeekEnd}<small>{row.weeks} reported</small></td>
                  <td>{display(row.impressions.total)}<small>{row.impressions.weeks} weeks</small><Review entries={row.impressionsToReview} /></td>
                  <td>{display(row.sessions.total)}<small>{row.sessions.weeks} weeks</small>
                    <Review entries={row.sessionsToReview} />
                  </td>
                  <td>{display(row.leads.total)}<small>{row.leads.weeks} weeks</small><Review entries={row.leadsToReview} /></td>
                  <td>{display(row.leadsPerMillionImpressions)}
                    {row.pairedWeeks.length ? <details><summary>{row.pairedWeeks.length} paired weeks</summary>
                      <p>{display(row.pairedLeads)} leads on {display(row.pairedImpressions)} impressions</p>
                      <small>Weeks starting {row.pairedWeeks.join(', ')}</small>
                    </details> : <small>No paired weeks</small>}
                  </td>
                  <td><a href={row.source.url}>{row.source.sheet}, {row.source.range}</a></td>
                </tr>)}</tbody>
              </table>
            </div>
          </>)}
        </section>
      </main>
    </div>
  </>;
}

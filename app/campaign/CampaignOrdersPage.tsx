import {headers} from 'next/headers';
import {pilotCampaign,pilotMarket} from './workbook/hosted';
import {isLocal,usesMarketOrderWorkbook} from './workbook/local';
import {campaignKey} from '@/lib/service';
import { redirect } from 'next/navigation';
import { AccessError, requireMember } from '@/lib/access';
import { loginPath } from '@/lib/login-errors';
import { campaignPlanUrl, resolveCampaignRoute } from '@/lib/campaign-routes';
import { SupabaseStore } from '@/lib/store';
import AppSidebar from '@/app/research/_components/AppSidebar';
import OrdersWorkspace from '@/app/orders/OrdersWorkspace';
import '@/app/research/research.css';
import '@/app/orders/orders.css';

export type CampaignSearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CampaignOrdersPage({ searchParams, calendar }: {
  searchParams: CampaignSearchParams; calendar: boolean;
}) {
  const { supabase } = await requireMember().catch(error => {
    if (error instanceof AccessError) redirect(loginPath(error));
    throw error;
  });
  const params = await searchParams;
  const value = (key: string) => typeof params[key] === 'string' ? params[key] : undefined;
  const year = Number(value('year'));
  const campaignId = value('campaignId');
  const campaign = campaignId ? await resolveCampaignRoute(new SupabaseStore(supabase), campaignId) : null;
  const legacyWorkflow = value('workflow') === 'digital' || Array.isArray(params.workflow) && params.workflow.includes('digital');
  if (legacyWorkflow || campaign?.legacy) {
    const canonical = new URLSearchParams({workflow:'broadcast'});
    const clientId = value('clientId') || campaign?.clientId;
    const planningYear = value('year') || (campaign ? String(campaign.year) : undefined);
    if (clientId) canonical.set('clientId', clientId);
    if (planningYear) canonical.set('year', planningYear);
    if (campaign?.id && clientId === campaign.clientId && Number(planningYear) === campaign.year) {
      canonical.set('campaignId', campaign.id);
    }
    for (const key of ['id', 'marketId', 'view']) {
      const field = value(key);
      if (field) canonical.set(key, field);
    }
    if (!calendar) canonical.set('section', value('section') === 'broadcast' ? 'broadcast' : 'digital');
    redirect('/campaign/' + (calendar ? 'calendar?' : 'orders?') + canonical);
  }
  const sameScope=campaign?.id && (!value('clientId')||value('clientId')===campaign.clientId) && (!year||year===campaign.year);
  if(!calendar&&sameScope&&campaignId===pilotCampaign&&value('workbook')==='1'&&!value('id')&&!value('view')&&
     usesMarketOrderWorkbook((await headers()).get('host')))
    redirect('/campaign/workbook?market='+encodeURIComponent(value('marketId')||pilotMarket));
  if(!calendar && sameScope && value('workbook')==='1' && isLocal((await headers()).get('host'))){
    const {ordersAdmin}=await import('@/lib/orders/runtime');
    const {data,error}=await ordersAdmin().from('ff_local_market_sheets').select('campaign_id,market_id').order('position');
    if(error)throw new Error('Could not check the campaign workbook.');
    const market=value('marketId');
    if(data?.[0]?.campaign_id===campaignId && (!market||data?.some(row=>row.campaign_id===campaignId&&row.market_id===market))){
      redirect('/campaign/workbook'+(market?'?market='+encodeURIComponent(market):''));
    }
  }
  const record=sameScope&&campaignId?await new SupabaseStore(supabase).get(campaignKey(campaignId)):null;
  const initialSection = value('section') === 'digital' ? 'digital' : 'broadcast';
  return <><AppSidebar current="campaign"/><div className="research-app">
    <main className="research-main campaign-calendar-main">
      <OrdersWorkspace campaignName={record?.payload.name} planUrl={campaignPlanUrl(sameScope?campaignId:undefined)+'&plan=1'} campaignId={sameScope?campaignId:undefined}
        initialOrderId={value('id')} initialClientId={value('clientId')||campaign?.clientId}
        initialYear={Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : campaign?.year}
        initialMarketId={value('marketId')} initialSection={initialSection}
        view={calendar ? 'calendar' : value('view') === 'historical' ? 'historical' : 'orders'} />
    </main>
  </div></>;
}

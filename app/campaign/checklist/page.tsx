import { redirect } from 'next/navigation';
import { AccessError, requireMember } from '@/lib/access';
import { campaignPlanUrl } from '@/lib/campaign-routes';
import { loginPath } from '@/lib/login-errors';
import AppSidebar from '@/app/research/_components/AppSidebar';
import CampaignChecklist from './CampaignChecklist';
import '@/app/research/research.css';
import '@/app/orders/orders.css';
import './checklist.css';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Campaign Checklist | Final Fore Media'};

export default async function CampaignChecklistPage({ searchParams }: {
  searchParams: Promise<Record<string,string | string[] | undefined>>;
}) {
  await requireMember().catch(error => {
    if (error instanceof AccessError) redirect(loginPath(error));
    throw error;
  });
  const {campaignId} = await searchParams;
  if (typeof campaignId !== 'string' || !campaignId) redirect(campaignPlanUrl());
  return <>
    <AppSidebar current="campaign"/>
    <div className="research-app">
      <main className="research-main campaign-calendar-main ff-checklist">
        <CampaignChecklist key={campaignId} campaignId={campaignId} planUrl={campaignPlanUrl(campaignId)}/>
      </main>
    </div>
  </>;
}

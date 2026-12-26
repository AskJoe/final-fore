import {notFound,redirect} from 'next/navigation';
import {AccessError} from '@/lib/access';
import {loginPath} from '@/lib/login-errors';
import {CampaignPlanner} from '@/lib/order-assistant/campaign-service';
import {orderRuntime} from '@/lib/orders/runtime';
import type {CampaignSearchParams} from '../CampaignOrdersPage';
import {pilotCampaign} from '../workbook/hosted';

export const dynamic='force-dynamic';

export default async function NegotiationsRedirect({searchParams}:{searchParams:CampaignSearchParams}) {
  const params=await searchParams;
  const {campaignId,region,marketId}=params;
  if(typeof campaignId!=='string'||Array.isArray(region)||Array.isArray(marketId))notFound();
  const runtime=await orderRuntime().catch(error=>{
    if(error instanceof AccessError)redirect(loginPath(error));
    throw error;
  });
  const {campaign}=await new CampaignPlanner(runtime).picker({campaign:campaignId});
  if(campaign?.id!==campaignId)notFound();
  const market=campaign.markets.find(item=>item.id===marketId);
  if(marketId&&!market||region&&!campaign.regions.some(item=>item.id===region)||
    market&&region&&market.region!==region)notFound();

  if(process.env.NEXT_PUBLIC_CLASSIC_CAMPAIGNS!=='1'){
    const selected=market?.region??region??campaign.regions.find(r=>r.id==='Mid')?.id??campaign.regions[0]?.id;
    if(!selected)notFound();
    const group=selected==='Unassigned'&&campaign.regions.length===1?'All markets':selected;
    const hash=encodeURIComponent(group).replaceAll("'",'%27')+'/0'+(market?'/'+encodeURIComponent(market.id):'');
    redirect('/campaign/region?'+new URLSearchParams({campaignId})+'#'+hash);
  }
  if(campaignId===pilotCampaign) {
    const destination=market??campaign.markets.find(item=>item.region===(region??'Mid'));
    if(!destination)notFound();
    redirect('/campaign/workbook?'+new URLSearchParams({market:destination.id,spreadsheet:'negotiations'}));
  }
  const query=new URLSearchParams({campaignId,clientId:campaign.clientId,year:String(campaign.year),workflow:'broadcast',workbook:'1'});
  if(market)query.set('marketId',market.id);
  redirect('/campaign/orders?'+query);
}

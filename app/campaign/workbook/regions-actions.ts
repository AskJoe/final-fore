'use server';

import {requireMember} from '@/lib/access';
import {ordersAdmin} from '@/lib/orders/runtime';
import {isMarketOrder,marketOrderKey} from '@/lib/orders/market-order';
import type {OrderDetail,OrderDocument} from '@/lib/orders/store';
import type {WorkingOrder} from '@/lib/order-assistant/working-order';
import {readDraft} from '@/lib/order-assistant/working-order-store';
import {campaignTabs,pilotCampaign} from './hosted';
import {regionsLine,type RegionsMarket} from './regions-data';

type SavedOrder = Pick<OrderDetail,'id'|'clientId'|'year'|'workflow'|'marketIds'|'originKey'|'revision'|'document'>;
const broadcast=(document:OrderDocument|undefined,year:number)=>
  document?.lines.filter(line=>line.media!=='Digital').map(line=>regionsLine(line,year))??[];

export async function readRegions(campaign:string,market:string) {
  if(campaign!==pilotCampaign) return {error:'Choose the Weed Man broadcast campaign.'};
  try {
    const {supabase}=await requireMember();
    const {data:record}=await supabase.from('ff_records').select('payload').eq('id','campaign:'+campaign).single().throwOnError();
    const plan=record?.payload;
    if(!plan||plan.workflow!=='broadcast'||plan.clientId!=='epic3'||plan.year!==2027)
      return {error:'This campaign workbook is unavailable.'};
    const roster=campaignTabs(plan);
    const selected=roster.find(tab=>tab.id===market);
    if(!selected?.region) return {error:'This market has no region assigned in the campaign.'};
    const {region}=selected;
    const tabs=roster.filter(tab=>tab.region===region);
    const db=ordersAdmin();
    const keys=tabs.map(tab=>marketOrderKey(plan.clientId,plan.year,tab.id));
    const [{data:orders},{data:working}]=await Promise.all([
      db.from('ff_order_drafts').select('id,clientId:client_id,year,workflow,marketIds:market_ids,originKey:origin_key,revision,document')
        .eq('client_id',plan.clientId).eq('year',plan.year).eq('workflow','broadcast').in('origin_key',keys).throwOnError(),
      db.from('ff_frankie_working_orders').select('order_id,revision,sourceRevision:source_revision,document')
        .eq('campaign_record_id','campaign:'+campaign).throwOnError(),
    ]);
    const allowed=new Set(tabs.map(tab=>tab.id));
    const current=new Map((orders as SavedOrder[]??[]).filter(order=>isMarketOrder(order)&&allowed.has(order.marketIds[0])&&
      order.document.lines.every(line=>line.marketId===order.marketIds[0])).map(order=>[order.marketIds[0],order]));
    const drafts=new Map((working??[]).map(row=>[row.order_id,readDraft(row as WorkingOrder)]));
    const markets:RegionsMarket[]=tabs.map(tab=>{
      const order=current.get(tab.id);
      const draft=order?drafts.get(order.id):undefined;
      const proposal=draft?.document.lines.every(line=>line.marketId===tab.id)?draft:undefined;
      return {...tab,orderId:order?.id,currentRevision:order?.revision,proposalRevision:proposal?.revision,rationale:proposal?.rationale,
        current:broadcast(order?.document,plan.year),proposed:broadcast(proposal?.document,plan.year),
        digital:!!order?.document.lines.some(line=>line.media==='Digital')};
    });
    return {region,markets};
  } catch {
    return {error:'Unable to open Regions. Check your access and reload the workbook.'};
  }
}

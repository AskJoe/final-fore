import { type NextRequest, NextResponse } from 'next/server';
import { AccessError } from '@/lib/access';
import { check } from '@/lib/domain/types';
import { failure } from '@/lib/http';
import { loginPath } from '@/lib/login-errors';
import { CampaignPlanner } from '@/lib/order-assistant/campaign-service';
import { chatgptCampaignUrl } from '@/lib/order-assistant/launch';
import { orderRuntime } from '@/lib/orders/runtime';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const scope = {
      campaignId: query.get('campaignId') ?? '',
      region: query.get('region') || undefined,
      marketId: query.get('marketId') || undefined,
    };
    const picker = await new CampaignPlanner(await orderRuntime()).picker({scope});
    check(picker.scope,'Choose a campaign to open Frankie.');
    return NextResponse.redirect(chatgptCampaignUrl(process.env.FINAL_FORE_CHATGPT_PLUGIN_ID, picker.scope),
      { status: 303, headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    if (error instanceof AccessError && error.status === 401)
      return NextResponse.redirect(new URL(loginPath(error), request.url));
    return failure(error);
  }
}

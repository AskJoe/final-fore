import { requireMember } from '@/lib/access';
import { parseChecklistChange } from '@/lib/campaign-checklist';
import { readCampaignChecklist, saveCampaignChecklist } from '@/lib/campaign-checklist-server';
import { failure, json, sameOrigin } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get('campaignId') ?? '';
    return json(await readCampaignChecklist(await requireMember(),id));
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return json({error:'Open the checklist in Final Fore to save changes.'},403);
  try {
    const member = await requireMember();
    const id = new URL(request.url).searchParams.get('campaignId') ?? '';
    const change = parseChecklistChange(await request.json());
    return json(await saveCampaignChecklist(member,id,change));
  } catch (error) {
    return failure(error);
  }
}

export type CampaignScope = { campaignId: string; region?: string; marketId?: string };

export function scopeQuery({ campaignId, region, marketId }: CampaignScope) {
  const query = new URLSearchParams({ campaignId });
  if (region) query.set('region', region);
  if (marketId) query.set('marketId', marketId);
  return query.toString();
}

export function negotiationHref(scope: CampaignScope) {
  return '/campaign/negotiations?' + scopeQuery(scope);
}

export function frankieHref(scope: CampaignScope) {
  return '/campaign/ask-frankie?' + scopeQuery(scope);
}

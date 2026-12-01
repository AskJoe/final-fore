-- Run after deploying the catalog entries. Keep the combined market assigned
-- so saved orders remain accessible under their original market ID.
begin;

do $$
declare
  campaign_key constant text := 'campaign:d4d1cf68-9534-4573-aa04-038badd64625';
  combined_id constant text := 'epic3-rochester-buffalo';
  rochester_id constant text := 'epic3-rochester';
  buffalo_id constant text := 'epic3-buffalo-east';
  allocation constant integer := 3500000;
  reserve constant integer := 350000;
  directory_payload jsonb;
  campaign_payload jsonb;
  client_index integer;
  combined_index integer;
  client_markets jsonb;
  campaign_markets jsonb;
  combined_market jsonb;
  rochester_market jsonb;
  buffalo_market jsonb;
  split_defaults jsonb;
begin
  perform id from public.ff_records
    where id in (campaign_key, 'directory') order by id for update;

  select payload into strict directory_payload from public.ff_records
    where id = 'directory' and kind = 'directory';
  select payload into strict campaign_payload from public.ff_records
    where id = campaign_key and kind = 'campaign';

  if not (campaign_payload @> '{"clientId":"epic3","year":2027,"workflow":"broadcast"}') then
    raise exception 'Expected the canonical Topco 2027 broadcast campaign.';
  end if;

  select ordinality - 1, client->'marketIds' into strict client_index, client_markets
    from jsonb_array_elements(directory_payload->'clients') with ordinality as c(client, ordinality)
    where client @> '{"id":"epic3","name":"Topco","brand":"Weed Man","active":true}';
  if coalesce(jsonb_typeof(client_markets), '') <> 'array' or not (client_markets ? combined_id) then
    raise exception 'The combined market must remain assigned to Topco.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(directory_payload->'clients') as c(client)
    where client->>'id' <> 'epic3' and client->'marketIds' ?| array[rochester_id, buffalo_id]
  ) then
    raise exception 'One of the split markets is already assigned to another client.';
  end if;

  campaign_markets := campaign_payload->'markets';
  select ordinality - 1, market into strict combined_index, combined_market
    from jsonb_array_elements(campaign_markets) with ordinality as m(market, ordinality)
    where market->>'marketId' = combined_id;
  select market into rochester_market from jsonb_array_elements(campaign_markets) as m(market)
    where market->>'marketId' = rochester_id;
  select market into buffalo_market from jsonb_array_elements(campaign_markets) as m(market)
    where market->>'marketId' = buffalo_id;

  if client_markets ?& array[rochester_id, buffalo_id]
    and rochester_market @> jsonb_build_object('override', allocation, 'channels', jsonb_build_object('r3', reserve))
    and buffalo_market @> jsonb_build_object('override', allocation, 'channels', jsonb_build_object('r3', reserve))
    and combined_market @> '{"override":0}'
    and combined_market #> '{channels,r3}' is null then
    return;
  end if;

  if client_markets ?| array[rochester_id, buffalo_id]
    or rochester_market is not null or buffalo_market is not null
    or combined_market->'override' is distinct from to_jsonb(2 * allocation)
    or combined_market #> '{channels,r3}' is distinct from to_jsonb(2 * reserve)
    or combined_market ? 'sharedBudgetMarketId'
    or exists (
      select 1 from jsonb_array_elements(campaign_markets) as m(market)
      where market->>'sharedBudgetMarketId' = combined_id
    ) then
    raise exception 'The combined budget, reserve, or market assignments changed. Review before applying the split.';
  end if;

  split_defaults := jsonb_build_object(
    'region', combined_market->'region', 'start', combined_market->'start', 'end', combined_market->'end',
    'override', allocation, 'channels', jsonb_build_object('r3', reserve)
  );
  campaign_markets := jsonb_set(
    campaign_markets, array[combined_index::text],
    (combined_market #- '{channels,r3}') || '{"override":0}'
  ) || jsonb_build_array(
    split_defaults || jsonb_build_object('marketId', rochester_id),
    split_defaults || jsonb_build_object('marketId', buffalo_id)
  );

  update public.ff_records
    set payload = jsonb_set(directory_payload, array['clients', client_index::text, 'marketIds'],
                            client_markets || jsonb_build_array(rochester_id, buffalo_id)),
        version = version + 1, updated_at = now()
    where id = 'directory';

  update public.ff_records
    set payload = jsonb_set(campaign_payload, '{markets}', campaign_markets)
                  || jsonb_build_object('revision', (campaign_payload->>'revision')::bigint + 1),
        version = version + 1, updated_at = now()
    where id = campaign_key;
end
$$;

commit;

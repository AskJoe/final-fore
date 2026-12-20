begin;

-- A publication enables confirmed slot links for one client and market.
create table public.ff_broadcast_slot_catalogs (
  client_id text not null,
  market_id text not null,
  revision integer not null check (revision > 0),
  primary key (client_id, market_id)
);

create table public.ff_broadcast_slots (
  client_id text not null,
  market_id text not null,
  id uuid not null default gen_random_uuid(),
  medium text not null check (medium in ('TV', 'Radio')),
  spot_seconds integer not null check (spot_seconds > 0),
  primary key (client_id, market_id, id),
  foreign key (client_id, market_id) references public.ff_broadcast_slot_catalogs(client_id, market_id)
);

-- Identity of a source occurrence, never its station or program label.
create table public.ff_broadcast_slot_links (
  client_id text not null,
  market_id text not null,
  slot_id uuid not null,
  kind text not null check (kind in ('order', 'draft', 'quote', 'paid_rate', 'prior_placement')),
  reference jsonb not null check (jsonb_typeof(reference) = 'array'),
  evidence_ref text not null check (btrim(evidence_ref) <> ''),
  reviewed_at timestamptz not null default statement_timestamp(),
  primary key (client_id, market_id, kind, reference),
  foreign key (client_id, market_id, slot_id) references public.ff_broadcast_slots(client_id, market_id, id)
);

alter table public.ff_broadcast_slot_catalogs enable row level security;
alter table public.ff_broadcast_slots enable row level security;
alter table public.ff_broadcast_slot_links enable row level security;
revoke all on public.ff_broadcast_slot_catalogs, public.ff_broadcast_slots, public.ff_broadcast_slot_links from public, anon, authenticated;
grant select on public.ff_broadcast_slot_catalogs, public.ff_broadcast_slots, public.ff_broadcast_slot_links to service_role;
grant update on public.ff_broadcast_slot_catalogs to service_role;

create function public.ff_broadcast_slot_catalog(p_client text, p_market text) returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object(
    'revision', catalog.revision,
    'slots', coalesce((select jsonb_agg(jsonb_build_object('id', slot.id, 'medium', slot.medium,
      'spotSeconds', slot.spot_seconds) order by slot.id) from public.ff_broadcast_slots slot
      where slot.client_id=catalog.client_id and slot.market_id=catalog.market_id), '[]'::jsonb),
    'links', coalesce((select jsonb_agg(jsonb_build_object('slotId', link.slot_id, 'kind', link.kind,
      'reference', link.reference) order by link.kind, link.reference) from public.ff_broadcast_slot_links link
      where link.client_id=catalog.client_id and link.market_id=catalog.market_id), '[]'::jsonb)
  ) from public.ff_broadcast_slot_catalogs catalog
  where catalog.client_id=p_client and catalog.market_id=p_market;
$$;

revoke all on function public.ff_broadcast_slot_catalog(text, text) from public, anon, authenticated;
grant execute on function public.ff_broadcast_slot_catalog(text, text) to service_role;

-- A pending proposal must be rechecked after the slot publication changes.
create or replace function public.ff_order_assistant_versions(p_market text) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare
  library_client text;
  slot_revisions jsonb;
begin
  lock table public.ff_verified_order_inputs, public.ff_library_records, public.ff_broadcast_slot_catalogs in share mode;
  select client->>'id' into library_client
  from public.ff_records directory
  cross join lateral jsonb_array_elements(directory.payload->'clients') client
  where directory.id='directory' and (client->'marketIds') ? p_market;
  if library_client is null then
    select min(client_id) into library_client from public.ff_order_drafts
      where market_ids=array[p_market] having count(distinct client_id)=1;
  end if;
  select jsonb_object_agg(client_id,revision) into slot_revisions
  from public.ff_broadcast_slot_catalogs where market_id=p_market;
  return jsonb_build_object(
    'sheets',coalesce((select jsonb_agg(jsonb_build_array(batch_key,sheet,imported_at,assistant_version) order by batch_key,sheet)
      from public.ff_broadcast_research_sheets),'[]'::jsonb),
    'reviews',coalesce((select jsonb_agg(jsonb_build_array(batch_key,review_key,market_id,reviewed_at) order by batch_key,review_key)
      from public.ff_broadcast_research_market_reviews where market_id=p_market),'[]'::jsonb),
    'directory',coalesce((select version from public.ff_records where id='directory'),0),
    'verifiedInputs',md5(coalesce((select string_agg(to_jsonb(input)::text, E'\n' order by input.id)
      from public.ff_verified_order_inputs input where input.market_id=p_market),'')),
    'library',coalesce((select jsonb_object_agg(id,published_revision) from public.ff_library_records
      where published_revision is not null and (id like 'instruction:%' or id='client:'||library_client)),'{}'::jsonb)
  ) || case when slot_revisions is null then '{}'::jsonb else jsonb_build_object('broadcastSlots',slot_revisions) end;
end;
$$;

commit;

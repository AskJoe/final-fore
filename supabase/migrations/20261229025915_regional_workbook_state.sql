begin;
-- Shared consideration flags and private, unfinished negotiation edits.
-- Versioned tombstones prevent stale tabs from resurrecting a cleared entry.
create table public.ff_regional_work (
  campaign_id text not null,
  client_id text not null,
  year integer not null,
  market_id text not null,
  quote_key text not null check (length(quote_key) between 1 and 1200),
  owner_key text not null,
  checked boolean,
  draft jsonb,
  version integer not null check (version > 0),
  updated_by uuid not null,
  updated_at timestamptz not null default now(),
  primary key(campaign_id,client_id,year,market_id,owner_key,quote_key),
  check (case when owner_key='shared' then checked is not null and draft is null
         else owner_key=updated_by::text and checked is null and
         (draft is null or (jsonb_typeof(draft)='object' and octet_length(draft::text)<=40000)) end)
);
alter table public.ff_regional_work enable row level security;
revoke all on public.ff_regional_work from public,anon,authenticated,service_role;
grant select,insert,update on public.ff_regional_work to service_role;
notify pgrst,'reload schema';
commit;

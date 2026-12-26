begin;
-- Application members go through the authenticated, campaign-scoped route.
-- No order foreign key, triggers, data migration or updates to existing tables.
create table public.ff_campaign_negotiations (
 id uuid primary key default gen_random_uuid(),
 campaign_id text not null,
 client_id text not null,
 year integer not null,
 market_id text not null,
 media text not null check (media in ('TV','Radio','Digital')),
 quote_key text not null check (length(quote_key) between 1 and 1200),
 rate bigint not null check (rate between 1 and 100000000000),
 note text not null check (length(note)<=5000),
 approved_rate bigint check (approved_rate between 1 and 100000000000),
 approved_by uuid,
 approved_at timestamptz,
 version integer not null default 1 check (version>0),
 updated_by uuid not null,
 updated_at timestamptz not null default now(),
 unique(campaign_id,client_id,year,market_id,media,quote_key),
 check ((approved_rate is null)=(approved_by is null) and (approved_rate is null)=(approved_at is null))
);
alter table public.ff_campaign_negotiations enable row level security;
revoke all on public.ff_campaign_negotiations from public,anon,authenticated,service_role;
grant select,insert,update on public.ff_campaign_negotiations to service_role;
notify pgrst,'reload schema';
commit;

begin;
create table public.ff_campaign_placements (
 id uuid primary key default gen_random_uuid(),
 campaign_id text not null,
 client_id text not null,
 year integer not null,
 market_id text not null,
 details jsonb not null check (
  jsonb_typeof(details)='object' and details->>'media' in ('TV','Radio','Digital')
  and details - array['media','station','program','format','days','vendor','start','end','audience','impressions']='{}'::jsonb
 ),
 unique (campaign_id,client_id,year,market_id,details)
);
alter table public.ff_campaign_placements enable row level security;
revoke all on public.ff_campaign_placements from public,anon,authenticated,service_role;
grant select on public.ff_campaign_placements to service_role;
notify pgrst,'reload schema';
commit;

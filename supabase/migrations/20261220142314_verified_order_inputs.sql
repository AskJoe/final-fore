begin;

-- Published inputs for order decisions. This migration never reads or rewrites orders.
create table public.ff_verified_order_inputs (
  id uuid primary key default gen_random_uuid(),
  client_id text not null check (length(client_id) between 1 and 80),
  market_id text not null check (length(market_id) between 1 and 80),
  year integer not null check (year between 1900 and 2200),
  kind text not null check (kind in ('past-broadcast','past-digital','digital-quote','broadcast-rate','buying-policy')),
  source_ref text not null check (length(source_ref) between 1 and 300),
  verified_at timestamptz not null default now(),
  payload jsonb not null check (jsonb_typeof(payload)='object')
);
create index ff_verified_order_inputs_scope on public.ff_verified_order_inputs(client_id,market_id,year,kind,id);
create unique index ff_verified_order_inputs_policy on public.ff_verified_order_inputs(client_id,market_id,year)
  where kind='buying-policy';
alter table public.ff_verified_order_inputs enable row level security;
revoke all on public.ff_verified_order_inputs from public, anon, authenticated;
grant select, insert, update, delete on public.ff_verified_order_inputs to service_role;

-- Include protected, published inputs in the source version checked atomically on Apply.
create or replace function public.ff_order_assistant_versions(p_market text) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
begin
  lock table public.ff_verified_order_inputs in share mode;
  return jsonb_build_object(
    'sheets',coalesce((select jsonb_agg(jsonb_build_array(batch_key,sheet,imported_at,assistant_version) order by batch_key,sheet)
      from public.ff_broadcast_research_sheets),'[]'::jsonb),
    'reviews',coalesce((select jsonb_agg(jsonb_build_array(batch_key,review_key,market_id,reviewed_at) order by batch_key,review_key)
      from public.ff_broadcast_research_market_reviews where market_id=p_market),'[]'::jsonb),
    'directory',coalesce((select version from public.ff_records where id='directory'),0),
    'verifiedInputs',md5(coalesce((select string_agg(to_jsonb(input)::text, E'\n' order by input.id)
      from public.ff_verified_order_inputs input where input.market_id=p_market),''))
  );
end;
$$;

commit;

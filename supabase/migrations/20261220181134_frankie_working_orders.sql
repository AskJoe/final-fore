begin;

create table public.ff_frankie_working_orders (
  campaign_record_id text not null references public.ff_records(id),
  order_id uuid not null references public.ff_order_drafts(id),
  source_revision integer not null check (source_revision > 0),
  revision integer not null check (revision > 0),
  document jsonb not null check (jsonb_typeof(document) = 'object'),
  updated_by uuid not null,
  updated_at timestamptz not null default now(),
  primary key (campaign_record_id, order_id)
);

alter table public.ff_frankie_working_orders enable row level security;
revoke all on public.ff_frankie_working_orders from public, anon, authenticated;
grant select, insert, update on public.ff_frankie_working_orders to service_role;

commit;

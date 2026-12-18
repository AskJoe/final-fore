-- Only research metadata. Never create, schedule or update orders here.
create table public.ff_research_receipts (
  file_id uuid primary key,
  sha256 text not null,
  market_id text not null,
  disposition text not null default 'pending' check (disposition in
    ('pending','existing','tv','radio','reference','hold','review')),
  category text not null default 'New submission awaiting review',
  checked_at timestamptz not null default now()
);
create table public.ff_research_releases (
  release_id text primary key,
  batch_key text not null,
  source_tv text not null,
  source_radio text not null,
  radio_version text not null,
  checked_at timestamptz not null default now(),
  activated_at timestamptz,
  receipt_count integer not null,
  tv_added integer not null,
  radio_added integer not null,
  held_quotes jsonb not null,
  receipt_decisions jsonb not null,
  radio_sources jsonb not null,
  previous_radio jsonb not null
);
alter table public.ff_research_receipts enable row level security;
alter table public.ff_research_releases enable row level security;
revoke all on public.ff_research_receipts, public.ff_research_releases from anon, authenticated, public;
grant select on public.ff_research_receipts, public.ff_research_releases to service_role;
grant select on public.ff_research_receipts to authenticated;
create policy ff_receipts_members_read on public.ff_research_receipts for select to authenticated using
 (exists(select from public.ff_members where user_id=(select auth.uid())));

-- Insert/update only, so the original file and every previous publication remain intact.
create function public.ff_reconcile_broadcast_intake(single_id uuid default null)
returns integer language plpgsql security definer set search_path='' as $$
declare affected integer;
begin
  insert into public.ff_research_receipts as old(file_id,sha256,market_id)
    select f.id,f.sha256,f.market_id from public.ff_research_files f
    join public.ff_research_conversations c on c.id=f.conversation_id
    where (single_id is null or f.id=single_id) and f.state='ready' and f.sha256 is not null
      and f.market_id like 'epic3-%' and c.manifest->>'campaignKey'='2027-research'
      and c.manifest->>'clientId'='epic3'
    on conflict (file_id) do update set sha256=excluded.sha256,market_id=excluded.market_id,
      checked_at=now(),disposition='pending',category='Changed file or market awaiting review'
      where old.sha256<>excluded.sha256 or old.market_id<>excluded.market_id;
  get diagnostics affected = row_count;
  return affected;
end $$;
revoke all on function public.ff_reconcile_broadcast_intake(uuid) from public,anon,authenticated;
grant execute on function public.ff_reconcile_broadcast_intake(uuid) to service_role;

create function public.ff_note_broadcast_upload() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.state='ready' then
    perform public.ff_reconcile_broadcast_intake(new.id);
  elsif tg_op='UPDATE' and old.state='ready' then
    update public.ff_research_receipts set disposition='hold',
      category='Source no longer ready. Check active publication.',checked_at=now() where file_id=new.id;
  end if;
  return new;
end $$;
revoke all on function public.ff_note_broadcast_upload() from public,anon,authenticated;
create trigger ff_note_broadcast_upload after insert or update of state,sha256,market_id on public.ff_research_files
for each row execute function public.ff_note_broadcast_upload();

create function public.ff_broadcast_intake_status()
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('received',count(*),'pending',count(*) filter(where disposition='pending'),
  'held',count(*) filter(where disposition in ('hold','review')),
  'checked',max(checked_at) filter(where disposition<>'pending'))
 from public.ff_research_receipts
$$;
revoke all on function public.ff_broadcast_intake_status() from public,anon;
grant execute on function public.ff_broadcast_intake_status() to authenticated, service_role;
select public.ff_reconcile_broadcast_intake(null);

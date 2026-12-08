-- Shared checklist choices have their own revision and never update campaign budgets or order drafts.
create table public.ff_campaign_checklist (
  campaign_record_id text not null references public.ff_records(id),
  market_id text not null check (market_id ~ '^[a-zA-Z0-9-]{1,100}$'),
  subject text not null default '' check (length(subject) <= 230),
  item text not null check (item in (
    'research','digital','worksheet','needRates','rates','msa','draft','orderSheet','clientPdf',
    'clientApproval','kyleFolder','repSend','repSign','repFolder','copy','confirmation','checked',
    'analysis','sales','matchesAnalysis','matchesMarkets','arielle','invoiced','va','notes'
  )),
  value text not null,
  revision integer not null default 1 check (revision > 0),
  updated_by uuid not null,
  updated_label text not null check (length(updated_label) between 1 and 254),
  updated_at timestamptz not null default now(),
  primary key(campaign_record_id, market_id, subject, item),
  check (
    (item = 'notes' and subject = '' and length(value) <= 2000)
    or (item <> 'notes' and value in ('auto','done','open','na'))
  ),
  check (subject = '' or item in ('research','needRates','rates','repSend','repSign','repFolder','copy','confirmation','checked'))
);

alter table public.ff_campaign_checklist enable row level security;
revoke all on public.ff_campaign_checklist from public, anon, authenticated;
grant select on public.ff_campaign_checklist to authenticated;
grant select, insert, update on public.ff_campaign_checklist to service_role;

create policy ff_campaign_checklist_read on public.ff_campaign_checklist for select to authenticated
  using (exists (select 1 from public.ff_members where user_id = (select auth.uid())));

-- The server supplies the verified member identity. Direct browser writes are unavailable.
-- Reset writes a revisioned automatic choice, preventing a stale client from resurrecting an old override.
create function public.ff_set_campaign_checklist(
  p_campaign_id uuid, p_market_id text, p_subject text, p_item text, p_value text,
  p_expected_revision integer, p_actor uuid, p_actor_label text
) returns jsonb language plpgsql security invoker set search_path = public, pg_temp
as $$
declare
  record_id text := 'campaign:' || p_campaign_id::text;
  saved public.ff_campaign_checklist;
begin
  if not exists (select 1 from public.ff_members where user_id = p_actor) then
    raise exception 'Final Fore membership is required.' using errcode = 'PT403';
  end if;
  perform 1 from public.ff_records
    where id = record_id and kind = 'campaign' and payload->>'workflow' = 'broadcast'
      and (payload->'markets') @> jsonb_build_array(jsonb_build_object('marketId',p_market_id))
    for share;
  if not found then
    raise exception 'This market is no longer in the campaign.' using errcode = 'PT404';
  end if;

  if p_expected_revision = 0 then
    insert into public.ff_campaign_checklist
      (campaign_record_id, market_id, subject, item, value, updated_by, updated_label)
    values (record_id, p_market_id, p_subject, p_item, p_value, p_actor, p_actor_label)
    on conflict do nothing returning * into saved;
  else
    update public.ff_campaign_checklist set value = p_value, revision = revision + 1,
      updated_by = p_actor, updated_label = p_actor_label, updated_at = clock_timestamp()
    where campaign_record_id = record_id and market_id = p_market_id
      and subject = p_subject and item = p_item and revision = p_expected_revision
    returning * into saved;
  end if;
  if not found then
    raise exception 'This checklist item changed in another window.' using errcode = 'PT409';
  end if;
  return to_jsonb(saved);
end;
$$;

revoke all on function public.ff_set_campaign_checklist(uuid,text,text,text,text,integer,uuid,text) from public, anon, authenticated;
grant execute on function public.ff_set_campaign_checklist(uuid,text,text,text,text,integer,uuid,text) to service_role;

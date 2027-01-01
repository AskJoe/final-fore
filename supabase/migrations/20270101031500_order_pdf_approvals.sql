begin;

-- One immutable receipt per reviewed file. No backfill, version changes or PDF copies.
create table public.ff_order_pdf_approvals (
  issue_id uuid primary key,
  order_id uuid not null,
  revision integer not null check (revision > 0),
  number text not null check (length(btrim(number)) > 0),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  reviewer_id uuid not null,
  approved_at timestamptz not null default now(),
  foreign key (order_id, issue_id) references public.ff_order_issues(order_id,id),
  unique (order_id, revision)
);
alter table public.ff_order_pdf_approvals enable row level security;
revoke all on public.ff_order_pdf_approvals from public,anon,authenticated,service_role;
grant select on public.ff_order_pdf_approvals to service_role;

-- The app verifies the file before calling. Serialize with draft saves and take the
-- receipt fields from the actual issue, even when several issues share a V1 number.
create function public.ff_approve_order_pdf(
  p_order uuid, p_issue uuid, p_revision integer, p_sha256 text, p_actor uuid
) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  draft public.ff_order_drafts%rowtype;
  issued public.ff_order_issues%rowtype;
  receipt public.ff_order_pdf_approvals%rowtype;
begin
  if not exists(select 1 from public.ff_members where user_id=p_actor) then
    raise exception 'Orders access denied.' using errcode='42501';
  end if;
  select * into draft from public.ff_order_drafts where id=p_order for update;
  if not found or draft.revision is distinct from p_revision or draft.workflow <> 'broadcast'
    or cardinality(draft.market_ids) <> 1 or draft.origin_key is distinct from
      ('broadcast|' || draft.client_id || '|' || draft.year::text || '|market|' || draft.market_ids[1]) then
    raise exception 'Refresh the current market order.' using errcode='PT409';
  end if;
  select * into issued from public.ff_order_issues
    where order_id=p_order and id=p_issue and revision=draft.revision and sha256=p_sha256;
  if not found then
    raise exception 'Review the current issued PDF.' using errcode='PT409';
  end if;
  insert into public.ff_order_pdf_approvals(issue_id,order_id,revision,number,sha256,reviewer_id)
    values(issued.id,issued.order_id,issued.revision,issued.document->>'number',issued.sha256,p_actor)
    on conflict (issue_id) do nothing;
  select * into strict receipt from public.ff_order_pdf_approvals where issue_id=p_issue;
  return to_jsonb(receipt);
end;
$$;
revoke all on function public.ff_approve_order_pdf(uuid,uuid,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.ff_approve_order_pdf(uuid,uuid,integer,text,uuid) to service_role;

commit;

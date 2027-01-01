begin;

-- Only a database administrator can authorize a historical file. Membership alone
-- never allows arbitrary uploads, replacing an approval or changing an issue.
create table public.ff_order_pdf_imports (
  issue_id uuid primary key,
  order_id uuid not null,
  issued_sha256 text not null check (issued_sha256 ~ '^[0-9a-f]{64}$'),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$' and sha256 <> issued_sha256),
  bytes integer not null check (bytes between 1 and 10485760),
  foreign key (order_id,issue_id) references public.ff_order_issues(order_id,id)
);
alter table public.ff_order_pdf_imports enable row level security;
revoke all on public.ff_order_pdf_imports from public, anon, authenticated, service_role;
grant select on public.ff_order_pdf_imports to service_role;

-- Keep the same lock, membership check and immutable receipt as normal approvals.
CREATE OR REPLACE FUNCTION public.ff_approve_order_pdf(p_order uuid, p_issue uuid, p_revision integer, p_sha256 text, p_actor uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  draft public.ff_order_drafts%rowtype;
  issued public.ff_order_issues%rowtype;
  imported public.ff_order_pdf_imports%rowtype;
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
    where order_id=p_order and id=p_issue and revision=draft.revision;
  if not found then
    raise exception 'Review the current issued PDF.' using errcode='PT409';
  end if;
  select * into imported from public.ff_order_pdf_imports
    where order_id=p_order and issue_id=p_issue;
  if found then
    if imported.issued_sha256 is distinct from issued.sha256 or imported.sha256 is distinct from p_sha256
      or not exists(select 1 from storage.objects
        where bucket_id='ff-order-pdfs'
          and name=p_order::text || '/approved/' || p_issue::text || '/' || imported.sha256 || '.pdf'
          and (metadata->>'size')::bigint=imported.bytes) then
      raise exception 'Review the authorized PDF.' using errcode='PT409';
    end if;
  elsif issued.sha256 is distinct from p_sha256 then
    raise exception 'Review the current issued PDF.' using errcode='PT409';
  end if;
  insert into public.ff_order_pdf_approvals(issue_id,order_id,revision,number,sha256,reviewer_id)
    values(issued.id,issued.order_id,issued.revision,issued.document->>'number',p_sha256,p_actor)
    on conflict (issue_id) do nothing;
  select * into strict receipt from public.ff_order_pdf_approvals where issue_id=p_issue;
  if receipt.sha256 is distinct from p_sha256 then
    raise exception 'A different PDF is already approved.' using errcode='PT409';
  end if;
  return to_jsonb(receipt);
end;
$function$
;
revoke all on function public.ff_approve_order_pdf(uuid,uuid,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.ff_approve_order_pdf(uuid,uuid,integer,text,uuid) to service_role;

commit;

begin;

-- Regional orders need the current draft, issue summaries, and restorable
-- placements. Keep audit snapshots on the history path.
create function public.ff_orders_regional_detail(p_id uuid) returns jsonb
language plpgsql stable set search_path='' as $$
declare
  draft public.ff_order_drafts%rowtype;
  saved record;
  candidate jsonb;
  seen text[];
  before_ids text[];
  after_ids text[];
  removed jsonb := '[]'::jsonb;
begin
  select * into draft from public.ff_order_drafts where id=p_id;
  if not found then return null; end if;
  seen := array(select value->>'id' from jsonb_array_elements(draft.document->'lines'));

  for saved in
    select detail#>'{before,lines}' as prior, detail#>'{after,lines}' as subsequent
    from public.ff_order_events
    where order_id=p_id and type='saved'
    order by revision desc, created_at desc, id
  loop
    if jsonb_typeof(saved.prior) is distinct from 'array' or
       jsonb_typeof(saved.subsequent) is distinct from 'array' then continue; end if;
    before_ids := array(select value->>'id' from jsonb_array_elements(saved.prior));
    after_ids := array(select value->>'id' from jsonb_array_elements(saved.subsequent));
    -- A full replacement ends the chain of placements that can be restored.
    exit when cardinality(after_ids)>0 and not (before_ids && after_ids);
    if before_ids <@ after_ids then continue; end if;
    for candidate in
      select value from jsonb_array_elements(saved.prior)
      where value->>'marketId'=draft.market_ids[1] and
        not (value->>'id'=any(seen) or value->>'id'=any(after_ids))
    loop
      removed := removed || jsonb_build_array(candidate);
      seen := array_append(seen,candidate->>'id');
    end loop;
  end loop;

  return public.ff_order_summary(draft) || jsonb_build_object(
    'document',draft.document,
    'issues',coalesce((select jsonb_agg(public.ff_order_issue_summary(i) order by i.revision desc)
       from public.ff_order_issues i where i.order_id=p_id),'[]'::jsonb),
    'removed',removed
  );
end;
$$;

create function public.ff_orders_command(p_actor_id uuid,p_action text,p_input jsonb,p_regional boolean) returns jsonb
language plpgsql set search_path='' as $$
declare
  operation text := p_input->>'operationId';
  fingerprint text := encode(sha256(convert_to(p_input::text,'UTF8')),'hex');
  target uuid := nullif(p_input->>'id','')::uuid;
  expected integer := (p_input->>'expectedRevision')::integer;
  result_id uuid;
  existing public.ff_order_operations%rowtype;
  draft public.ff_order_drafts%rowtype;
  preceding public.ff_order_drafts%rowtype;
  issue public.ff_order_issues%rowtype;
  event public.ff_order_events%rowtype;
  cal public.ff_order_calendars%rowtype;
  deadline public.ff_order_deadlines%rowtype;
  next_document jsonb;
  next_markets text[];
  linked_deadline_id uuid;
  linked_id uuid;
  copied_at timestamptz;
  report jsonb;
begin
  if p_actor_id is null or not exists (select 1 from public.ff_members where user_id=p_actor_id) then
    raise exception 'Orders access denied.' using errcode='42501';
  end if;
  if not coalesce(length(operation) between 1 and 100,false) then
    raise exception 'A valid operation ID is required.' using errcode='PT400';
  end if;

  -- One operation ID per actor. Serialize retries before reading the receipt.
  perform pg_advisory_xact_lock(hashtextextended(p_actor_id::text || '/' || operation,0));
  select * into existing from public.ff_order_operations where actor_id=p_actor_id and operation_id=operation;
  if found then
    if existing.action<>p_action or existing.fingerprint<>fingerprint then
      raise exception 'This operation ID was already used for different details.' using errcode='PT409';
    end if;
    result_id := existing.result_id;
  elsif p_action='saveCalendar' then
    if not coalesce(length(trim(p_input->>'name')) between 1 and 150,false) then
      raise exception 'Enter a calendar name.' using errcode='PT400';
    end if;
    if target is null and expected=0 then
      insert into public.ff_order_calendars(client_id,year,name)
      values (p_input->>'clientId',(p_input->>'year')::integer,trim(p_input->>'name'))
      returning id into result_id;
    else
      update public.ff_order_calendars set name=trim(p_input->>'name'),revision=revision+1
      where id=target and revision=expected returning id into result_id;
    end if;
  elsif p_action='saveMarketDeadlines' then
    select * into cal from public.ff_order_calendars where id=(p_input->>'calendarId')::uuid for update;
    if not found then raise exception 'Calendar not found.' using errcode='PT404'; end if;
    if nullif(p_input->>'marketId','') is null or p_input->>'dueDate' is null then
      raise exception 'Choose a market and due date.' using errcode='PT400';
    end if;
    insert into public.ff_order_deadlines(calendar_id,market_id,step,due_date)
    select cal.id,p_input->>'marketId',step,(p_input->>'dueDate')::date
    from unnest(array['tv','radio','digital','copy']) as steps(step)
    on conflict (calendar_id,market_id,step) do nothing;
    result_id := cal.id;
  elsif p_action in ('saveDeadline','recordCopySend') then
    if target is not null then
      select * into deadline from public.ff_order_deadlines where id=target for update;
      if not found then raise exception 'Deadline not found.' using errcode='PT404'; end if;
      if expected is distinct from deadline.revision then raise exception 'Deadline changed.' using errcode='PT409'; end if;
    end if;
    if p_action='recordCopySend' then
      if target is null or deadline.step<>'copy' then
        raise exception 'Choose an ad-copy deadline.' using errcode='PT400';
      end if;
      copied_at := (p_input->>'sentAt')::timestamptz;
      if copied_at>now() then raise exception 'Ad-copy send time must be in the past.' using errcode='PT400'; end if;
      update public.ff_order_deadlines set copy_sent_at=copied_at, copy_sent_note=p_input->>'note',revision=revision+1
      where id=target returning id into result_id;
    else
      select * into cal from public.ff_order_calendars where id=(p_input->>'calendarId')::uuid;
      if not found then raise exception 'Calendar not found.' using errcode='PT404'; end if;
      if target is null and expected=0 then
        insert into public.ff_order_deadlines(calendar_id,market_id,step,due_date,status_override,legacy_refs)
        values (cal.id,p_input->>'marketId',p_input->>'step',(p_input->>'dueDate')::date,
          p_input->>'statusOverride',coalesce(p_input->'legacyRefs','[]'::jsonb))
        returning * into deadline;
      elsif target is not null and deadline.calendar_id=cal.id then
        if deadline.market_id is distinct from (p_input->>'marketId') or deadline.step is distinct from (p_input->>'step') then
          raise exception 'Choose the deadline’s original market and step.' using errcode='PT400';
        end if;
        update public.ff_order_deadlines set due_date=(p_input->>'dueDate')::date,
          status_override=case when p_input ? 'statusOverride' then p_input->>'statusOverride' else status_override end,
          legacy_refs=coalesce(p_input->'legacyRefs',legacy_refs),revision=revision+1 where id=target returning * into deadline;
      end if;
      result_id := deadline.id;
      if result_id is not null and p_input ? 'orderIds' then
        if jsonb_typeof(p_input->'orderIds')<>'array' or jsonb_array_length(p_input->'orderIds')>100 then
          raise exception 'Choose up to 100 linked orders.' using errcode='PT400';
        end if;
        delete from public.ff_order_deadline_links as links where links.deadline_id=result_id;
        for linked_id in select distinct value::uuid from jsonb_array_elements_text(p_input->'orderIds') order by 1 loop
          select * into draft from public.ff_order_drafts where id=linked_id for update;
          if not found or not public.ff_order_link_eligible(deadline,cal,draft) then
            raise exception 'Order and deadline must match by client, year, market and workflow.' using errcode='PT400';
          end if;
          insert into public.ff_order_deadline_links(deadline_id,order_id) values (result_id,linked_id);
        end loop;
      end if;
    end if;
  elsif p_action in ('saveOrder','createRevision','reviseOrder','restoreRevision','finalizeOrder','recordDownload','recordSend','correctSend') then
    if p_action='saveOrder' and nullif(p_input->>'deadlineId','') is not null then
      linked_deadline_id := (p_input->>'deadlineId')::uuid;
      select * into deadline from public.ff_order_deadlines where id=linked_deadline_id for update;
      if not found then raise exception 'Deadline not found.' using errcode='PT404'; end if;
      if deadline.revision is distinct from (p_input->>'deadlineRevision')::integer then
        raise exception 'Deadline changed.' using errcode='PT409';
      end if;
      select * into cal from public.ff_order_calendars where id=deadline.calendar_id;
    end if;
    if target is not null then
      select * into draft from public.ff_order_drafts where id=target for update;
      if not found then raise exception 'Order not found.' using errcode='PT404'; end if;
    end if;

    if p_action='saveOrder' and target is null then
      if expected is distinct from 0 then raise exception 'Order changed.' using errcode='PT409'; end if;
      select array_agg(value order by ordinal) into next_markets
      from jsonb_array_elements_text(p_input->'marketIds') with ordinality as scope(value,ordinal);
      insert into public.ff_order_drafts (client_id,year,market_ids,workflow,origin_key,firm_id,rep_id,revision,document,seed)
      values (p_input->>'clientId',(p_input->>'year')::integer,next_markets,p_input->>'workflow',
        nullif(p_input->>'originKey',''),nullif(p_input->>'firmId',''),nullif(p_input->>'repId',''),1,
        p_input->'document',nullif(p_input->'seed','null'::jsonb))
      returning * into draft;
      insert into public.ff_order_events(order_id,type,revision,actor_id,detail)
      values (draft.id,'saved',draft.revision,p_actor_id,jsonb_build_object('before',null,'after',draft.document));
    elsif p_action in ('saveOrder','createRevision','reviseOrder','restoreRevision','finalizeOrder') then
      if target is null then raise exception 'Choose an order.' using errcode='PT400'; end if;
      if expected is distinct from draft.revision then raise exception 'Order changed.' using errcode='PT409'; end if;
      select * into issue from public.ff_order_issues where order_id=target and revision=draft.revision;

      if p_action='finalizeOrder' then
        if issue.id is null then
          insert into public.ff_order_issues (order_id,revision,storage_key,sha256,bytes,template_version,document)
          values (target,draft.revision,p_input#>>'{artifact,storageKey}',p_input#>>'{artifact,sha256}',
            (p_input#>>'{artifact,bytes}')::integer,p_input#>>'{artifact,templateVersion}',draft.document) returning * into issue;
          insert into public.ff_order_events(order_id,type,revision,issue_id,actor_id)
          values (target,'finalized',issue.revision,issue.id,p_actor_id);
        end if;
      else
        preceding := draft;
        next_document := draft.document;
        if p_action in ('createRevision','reviseOrder') then
          if issue.id is null then raise exception 'Only a finalized order needs a new draft revision.' using errcode='PT400'; end if;
        elsif issue.id is not null then
          raise exception 'Create a new draft revision before changing a finalized order.' using errcode='PT409';
        elsif p_action='restoreRevision' then
          select * into event from public.ff_order_events where id=(p_input->>'eventId')::uuid and order_id=target and type='saved';
          if not found then raise exception 'Order revision not found.' using errcode='PT404'; end if;
          next_document := event.detail->'after';
        else
          next_document := p_input->'document';
        end if;
        if p_action<>'saveOrder' or next_document is distinct from preceding.document or
          (p_input ? 'firmId' and nullif(p_input->>'firmId','') is distinct from preceding.firm_id) or
          (p_input ? 'repId' and nullif(p_input->>'repId','') is distinct from preceding.rep_id)
        then
          update public.ff_order_drafts set document=next_document,revision=revision+1,updated_at=now(),
            firm_id=case when p_action='saveOrder' and p_input ? 'firmId' then nullif(p_input->>'firmId','') else firm_id end,
            rep_id=case when p_action='saveOrder' and p_input ? 'repId' then nullif(p_input->>'repId','') else rep_id end
          where id=target returning * into draft;
          if exists (
            select 1 from public.ff_order_deadline_links l
            join public.ff_order_deadlines d on d.id=l.deadline_id
            join public.ff_order_calendars c on c.id=d.calendar_id
            where l.order_id=target and not public.ff_order_link_eligible(d,c,draft)
          ) then
            raise exception 'Update the order’s deadline links before changing its media.' using errcode='PT400';
          end if;
          insert into public.ff_order_events(order_id,type,revision,actor_id,detail)
          values (target,'saved',draft.revision,p_actor_id,
            jsonb_build_object('before',preceding.document,'after',draft.document,'action',p_action));
        end if;
      end if;
    else
      select * into issue from public.ff_order_issues where id=(p_input->>'issueId')::uuid and order_id=target;
      if not found then raise exception 'Issued order not found.' using errcode='PT404'; end if;
      if p_action='recordDownload' then
        insert into public.ff_order_events(order_id,type,revision,issue_id,actor_id)
        values (target,'downloaded',issue.revision,issue.id,p_actor_id);
      elsif p_action='recordSend' then
        if not coalesce(length(trim(p_input->>'recipient')) between 1 and 320,false)
          or (p_input->>'sentAt')::timestamptz is null
          or (p_input->>'sentAt')::timestamptz>now() then
          raise exception 'Enter the recipient and a valid past send time.' using errcode='PT400';
        end if;
        insert into public.ff_order_events(order_id,type,revision,issue_id,actor_id,detail)
        values (target,'sent',issue.revision,issue.id,p_actor_id,
          jsonb_build_object('recipient',trim(p_input->>'recipient'),'sentAt',p_input->>'sentAt','note',p_input->>'note'));
      else
        select * into event from public.ff_order_events
        where id=(p_input->>'sendEventId')::uuid and issue_id=issue.id and type='sent';
        if not found then raise exception 'Send record not found.' using errcode='PT404'; end if;
        insert into public.ff_order_events(order_id,type,revision,issue_id,actor_id,detail,corrects_event_id)
        values (target,'sendCorrected',issue.revision,issue.id,p_actor_id,
          jsonb_build_object('sendEventId',event.id,'note',p_input->>'note'),event.id);
      end if;
    end if;

    result_id := draft.id;
    if linked_deadline_id is not null then
      if not public.ff_order_link_eligible(deadline,cal,draft) then
        raise exception 'Order and deadline must match by client, year, market and workflow.' using errcode='PT400';
      end if;
      insert into public.ff_order_deadline_links(deadline_id,order_id) values (linked_deadline_id,draft.id) on conflict do nothing;
      if found then update public.ff_order_deadlines set revision=revision+1 where id=linked_deadline_id; end if;
    end if;
  else
    raise exception 'Choose a supported Orders action.' using errcode='PT400';
  end if;

  if result_id is null then raise exception 'Order workspace changed.' using errcode='PT409'; end if;
  if existing.actor_id is null then
    insert into public.ff_order_operations (actor_id,operation_id,action,fingerprint,result_id)
    values (p_actor_id,operation,p_action,fingerprint,result_id);
  end if;
  if p_action in ('saveCalendar','saveMarketDeadlines') then report := public.ff_order_calendar_detail(result_id);
  elsif p_action in ('saveDeadline','recordCopySend') then report := public.ff_order_deadline_detail(result_id);
  elsif p_regional then report := public.ff_orders_regional_detail(result_id);
  else report := public.ff_orders_detail(result_id);
  end if;
  return report;
end;
$$;

-- Existing callers keep the original response and operation fingerprint.
create or replace function public.ff_orders_command(p_actor_id uuid,p_action text,p_input jsonb) returns jsonb
language sql set search_path='' as $$
  select public.ff_orders_command(p_actor_id,p_action,p_input,false);
$$;

revoke all on function public.ff_orders_regional_detail(uuid),
  public.ff_orders_command(uuid,text,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.ff_orders_regional_detail(uuid),
  public.ff_orders_command(uuid,text,jsonb,boolean) to service_role;

commit;

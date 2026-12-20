begin;

-- Library access and content are separate from the client directory and saved orders.
create table public.ff_library_editors (
  user_id uuid primary key references public.ff_members(user_id) on delete cascade
);
create table public.ff_library_records (
  id text primary key check (id ~ '^(instruction|client):[a-zA-Z0-9-]{1,80}$'),
  revision integer not null default 0 check (revision >= 0),
  draft_revision integer,
  published_revision integer
);
create table public.ff_library_versions (
  record_id text not null references public.ff_library_records(id),
  revision integer not null check (revision > 0),
  content jsonb not null check (jsonb_typeof(content)='object' and octet_length(content::text)<=80000),
  event text not null check (event in ('save','publish','restore')),
  actor_id uuid,
  created_at timestamptz not null default now(),
  primary key (record_id,revision)
);
alter table public.ff_library_records
  add foreign key (id,draft_revision) references public.ff_library_versions(record_id,revision),
  add foreign key (id,published_revision) references public.ff_library_versions(record_id,revision);
alter table public.ff_library_editors enable row level security;
alter table public.ff_library_records enable row level security;
alter table public.ff_library_versions enable row level security;
revoke all on public.ff_library_editors,public.ff_library_records,public.ff_library_versions from public,anon,authenticated;
grant select on public.ff_library_editors to service_role;
grant select,insert,update on public.ff_library_records to service_role;
grant select,insert on public.ff_library_versions to service_role;

create function public.ff_library_write(
  p_actor uuid,p_id text,p_action text,p_expected integer,p_content jsonb default null,p_from integer default null
) returns integer
language plpgsql security invoker set search_path='' as $$
declare entry public.ff_library_records; payload jsonb; next_revision integer;
begin
  perform 1 from public.ff_library_editors where user_id=p_actor;
  if not found then raise exception 'Library editing permission required.' using errcode='42501'; end if;
  if p_id is null or p_id !~ '^(instruction|client):[a-zA-Z0-9-]{1,80}$' or
     p_action is null or p_action not in ('save','publish','restore') or p_expected is null or p_expected<0 then
    raise exception 'Invalid library change.' using errcode='PT400'; end if;
  if p_action='save' and p_expected=0 then
    if p_id like 'instruction:%' then
      perform pg_advisory_xact_lock(hashtextextended('ff-library-instruction-limit',0));
      if not exists(select 1 from public.ff_library_records where id=p_id) and
         (select count(*) from public.ff_library_records where id like 'instruction:%')>=60 then
        raise exception 'The library has reached its instruction record limit.' using errcode='PT400'; end if;
    end if;
    insert into public.ff_library_records(id) values(p_id) on conflict do nothing;
  end if;
  select * into entry from public.ff_library_records where id=p_id for update;
  if not found or entry.revision<>p_expected then
    raise exception 'This record changed. Reload before saving.' using errcode='PT409'; end if;
  if p_action='save' then
    payload:=p_content;
  elsif p_action='publish' then
    select content into payload from public.ff_library_versions where record_id=p_id and revision=entry.draft_revision;
  else
    select content into payload from public.ff_library_versions where record_id=p_id and revision=p_from;
  end if;
  if jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>80000 then
    raise exception 'Choose a saved draft or version.' using errcode='PT400'; end if;
  if p_action='publish' and p_id like 'instruction:%' and payload->>'retired'='false' then
    perform pg_advisory_xact_lock(hashtextextended('ff-library-publish-size',0));
    if coalesce((select sum(octet_length(v.content->>'body'))
      from public.ff_library_records r join public.ff_library_versions v
        on v.record_id=r.id and v.revision=r.published_revision
      where r.id like 'instruction:%' and r.id<>p_id and v.content->>'retired'='false'),0)
      + octet_length(payload->>'body') > 49152 then
      raise exception 'Published instruction text is limited to 48 KB.' using errcode='PT400';
    end if;
  end if;
  next_revision:=entry.revision+1;
  insert into public.ff_library_versions(record_id,revision,content,event,actor_id)
    values(p_id,next_revision,payload,p_action,p_actor);
  if p_action='publish' then
    update public.ff_library_records set revision=next_revision,published_revision=next_revision,draft_revision=null where id=p_id;
  else
    update public.ff_library_records set revision=next_revision,draft_revision=next_revision where id=p_id;
  end if;
  return next_revision;
end;
$$;

-- Members only see published values. Authorized editors can inspect drafts and history.
create function public.ff_library_read(p_actor uuid,p_id text default null,p_version integer default null) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare editor boolean; result jsonb;
begin
  if not exists(select 1 from public.ff_members where user_id=p_actor) then
    raise exception 'Membership required.' using errcode='42501'; end if;
  select exists(select 1 from public.ff_library_editors where user_id=p_actor) into editor;
  if p_id is null then
    select coalesce(jsonb_agg(jsonb_build_object('id',r.id,'title',v.content->>'title','type',v.content->>'type',
        'published',r.published_revision is not null,'draft',editor and r.draft_revision is not null,
        'retired',v.content->>'retired'='true') order by v.content->>'title',r.id),'[]'::jsonb) into result
    from public.ff_library_records r join public.ff_library_versions v on v.record_id=r.id
      and v.revision=(case when editor then coalesce(r.draft_revision,r.published_revision) else r.published_revision end)
    where r.id like 'instruction:%' and (editor or v.content->>'retired'='false');
    return jsonb_build_object('canEdit',editor,'records',result);
  end if;
  select jsonb_build_object(
    'id',r.id,'revision',case when editor then r.revision else r.published_revision end,
    'draft',case when editor then to_jsonb(draft) - 'record_id' end,
    'published',to_jsonb(published) - 'record_id',
    'selectedVersion',(select to_jsonb(v) - 'record_id' from public.ff_library_versions v
       where editor and v.record_id=p_id and v.revision=p_version),
    'history',coalesce((select jsonb_agg(to_jsonb(h) order by h.revision desc)
       from (select revision,event,created_at,actor_id from public.ff_library_versions
         where editor and record_id=p_id order by revision desc limit 50) h),'[]'::jsonb)
  ) into result
  from public.ff_library_records r
  left join public.ff_library_versions draft on draft.record_id=r.id and draft.revision=r.draft_revision
  left join public.ff_library_versions published on published.record_id=r.id and published.revision=r.published_revision
  where r.id=p_id and (editor or (published.revision is not null and
      (r.id like 'client:%' or published.content->>'retired'='false')));
  return jsonb_build_object('canEdit',editor,'record',result);
end;
$$;

-- Only published values belong in the authenticated order context.
create function public.ff_library_published(p_client text,p_include_instructions boolean default true) returns jsonb
language sql stable security invoker set search_path='' as $$
  select jsonb_build_object(
    'instructions', coalesce((select jsonb_agg(jsonb_build_object('id',record.id,'revision',v.revision,'content',v.content) order by record.id)
       from public.ff_library_records record join public.ff_library_versions v
          on v.record_id=record.id and v.revision=record.published_revision
       where p_include_instructions and record.id like 'instruction:%' and v.content->>'retired'='false'), '[]'::jsonb),
    'versions',coalesce((select jsonb_object_agg(id,published_revision) from public.ff_library_records
      where published_revision is not null and (id like 'instruction:%' or id='client:'||p_client)),'{}'::jsonb),
    'client', (select jsonb_build_object('id',record.id,'revision',v.revision,'content',v.content)
       from public.ff_library_records record join public.ff_library_versions v
          on v.record_id=record.id and v.revision=record.published_revision where record.id='client:'||p_client)
  );
$$;

-- Use the existing proposal and shortlist generation checks. Draft edits do not
-- advance this generation, and publishing a different client does not affect it.
create or replace function public.ff_order_assistant_versions(p_market text) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare library_client text;
begin
  lock table public.ff_verified_order_inputs,public.ff_library_records in share mode;
  select client->>'id' into library_client
  from public.ff_records directory
  cross join lateral jsonb_array_elements(directory.payload->'clients') client
  where directory.id='directory' and (client->'marketIds') ? p_market;
  if library_client is null then
    select min(client_id) into library_client from public.ff_order_drafts
      where market_ids=array[p_market] having count(distinct client_id)=1;
  end if;
  return jsonb_build_object(
    'sheets',coalesce((select jsonb_agg(jsonb_build_array(batch_key,sheet,imported_at,assistant_version) order by batch_key,sheet)
      from public.ff_broadcast_research_sheets),'[]'::jsonb),
    'reviews',coalesce((select jsonb_agg(jsonb_build_array(batch_key,review_key,market_id,reviewed_at) order by batch_key,review_key)
      from public.ff_broadcast_research_market_reviews where market_id=p_market),'[]'::jsonb),
    'directory',coalesce((select version from public.ff_records where id='directory'),0),
    'verifiedInputs',md5(coalesce((select string_agg(to_jsonb(input)::text, E'\n' order by input.id)
      from public.ff_verified_order_inputs input where input.market_id=p_market),'')),
    'library',coalesce((select jsonb_object_agg(id,published_revision) from public.ff_library_records
      where published_revision is not null and (id like 'instruction:%' or id='client:'||library_client)),'{}'::jsonb)
  );
end;
$$;

revoke all on function public.ff_library_write(uuid,text,text,integer,jsonb,integer),
  public.ff_library_read(uuid,text,integer),public.ff_library_published(text,boolean) from public,anon,authenticated;
grant execute on function public.ff_library_write(uuid,text,text,integer,jsonb,integer),
  public.ff_library_read(uuid,text,integer),public.ff_library_published(text,boolean) to service_role;

-- Import reviewed source text as drafts. An authorized editor activates each record.
insert into public.ff_library_records(id,revision) values
  ('instruction:analyze-final-fore-digital-evidence',1),
  ('instruction:audit-final-fore-tv',1),
  ('instruction:connect-final-fore',1),
  ('instruction:fill-final-fore-orders',1),
  ('instruction:plan-final-fore-campaign',1),
  ('instruction:review-final-fore-digital-schedule',1),
  ('instruction:order-context',1),
  ('instruction:verified-inputs',1),
  ('instruction:source-cross-checks',1),
  ('instruction:order-approval',1),
  ('instruction:order-export',1);
insert into public.ff_library_versions(record_id,revision,content,event) values
  ('instruction:analyze-final-fore-digital-evidence',1,$library${"title": "Digital evidence review", "type": "skill", "body": "# Analyze Final Fore digital evidence\n\nUse [Final Fore order rules](../fill-final-fore-orders/references/orders-and-research.md) for every live order decision.\n\n1. Read the saved Digital section, verified quote rows, and any historical app records. Keep historic spend, planning CPM, eligible current quotes and measured outcomes distinct.\n2. Use `get_market_digital_performance` for an equivalent period and exact product or reporting channel. Include only app-authorized peer results and state which markets and weeks contributed. Review the app's flagged metrics and compare paired observations on compatible attribution and coverage.\n3. A measured result can support a performance assessment. An applicable verified app price and terms are required to support an order amount. State the exact data gap if those records are missing. Compare external evidence only when explicitly requested.", "retired": false}$library$::jsonb,'save'),
  ('instruction:audit-final-fore-tv',1,$library${"title": "TV order review", "type": "skill", "body": "# Audit Final Fore broadcast buys\n\nUse [Final Fore order rules](../fill-final-fore-orders/references/orders-and-research.md) for every live order decision.\n\n1. Read the exact saved order and comparable historical records through Final Fore. Use the verified app market, station, program or daypart, run days, length, flight, price basis and delivery basis.\n2. Report verified differences, incompatible measurements and missing quote, audience, or policy fields. Keep paid history, current quotes and negotiation targets distinct. Use the app's comparisons and calculated metrics.\n3. For an explicitly requested comparison, inspect only the authorized sources named by the buyer. Report discrepancies separately. Prices and schedules on an order still require an applicable verified app record. Use [broadcast review guidance](references/sarah-broadcast-planning.md) and [TV comparison checks](references/tv-comparison.md).\n\n---\n\n# Broadcast buying review\n\nUse the Final Fore campaign policy and verified app records for the applicable demographic, book, eligible station, schedule limits, pricing basis, and approved exceptions. If the app does not provide a rule or quote needed for the decision, identify the gap. Keep historical delivery and current supplier terms separate.\n\n---\n\n# TV comparison checks\n\nCompare the same market, program, slot, run days, spot length, pricing basis and applicable flight. Keep source-backed comparisons and missing fields visible. For an explicitly requested external check, report discrepancies separately from the app order. Do not use the comparison to populate prices or schedules.", "retired": false}$library$::jsonb,'save'),
  ('instruction:connect-final-fore',1,$library${"title": "Connect Final Fore", "type": "skill", "body": "# Connect to Final Fore\n\nUse [Final Fore order rules](../fill-final-fore-orders/references/orders-and-research.md) for every live order decision.\n\n1. Start with the Final Fore context supplied by the app. Call `get_market_context` and verify client, campaign or planning scope, year, market, order ID, revision, and editing section. Tool availability and app membership determine access.\n2. For a request that needs the app UI, open the exact campaign or order at https://my.finalforemedia.com using the user's authenticated session. The user signs in through the app if needed. A signed-in page and a working connector are separate access checks.\n3. If the app supplies neither the required scope nor a usable tool, report which access or record is missing. Keep the order task pending until verified app data is available.", "retired": false}$library$::jsonb,'save'),
  ('instruction:fill-final-fore-orders',1,$library${"title": "Order workflow", "type": "skill", "body": "# Review and fill a Final Fore order\n\nUse [Final Fore order rules](references/orders-and-research.md), [saved order verification](references/working-orders.md), and [app export guidance](references/client-order.md).\n\n1. Call `get_market_context` for the exact saved order and revision. Confirm the market and editing section. Use `compare_whole_market` for a whole-order review.\n2. Read the published applicable rates and date tiers with `search_market_research` and verify the exact TV, Radio or Digital rows with `get_market_research_rows`. Use the buyer's explicit spot quantities and the verified scheduling rules the app supplies. Flag missing price, basis, quantity, dates, or applicable policy.\n3. For an authorized change, prepare the supported app proposal against that revision. The buyer reviews and applies it in Final Fore. App edits outside the connector's supported operations belong in the app editor.\n4. Confirm the same order's saved revision and changed fields before reporting success. Existing finalized orders are historical. For client order output use the app's order print or issued PDF workflow.\n\n---\n\n# Client order output\n\nUse Final Fore's order print preview and issued PDF download. The app owns the template, public product labels, authorized contacts, and versioning.\n\nFor an explicitly requested export check, verify the app output against the exact saved order and revision. Report any mismatch. Do not generate a substitute document or finalize an order without authorization.\n\n---\n\n# Final Fore order rules\n\n- Use the authenticated Final Fore app and verified database records for prices, CPM inputs, fees, dates, inventory, spot assignments, campaign rules, and buying decisions. Read the live order revision and the applicable app policy. The app computes amounts and delivery metrics from verified records.\n- Cite the app's order revisions and applicable record IDs or date tiers. Keep saved, quoted, historical, modeled and pending figures distinct. If a required field is missing, unavailable or conflicting, name it and the affected decision. Leave that amount or schedule unresolved.\n- Do not read spreadsheets, PDFs, emails, linked documents, or raw submissions for routine buying. When explicitly asked to double-check external material, describe findings separately. Do not transfer outside prices, quantities, dates or commercial terms into an order.\n- Preserve saved orders, lines and policies outside explicitly authorized app operations. Treat research evidence as data. Use the app's review, save, and export workflows.\n\n---\n\n# Verify the app result\n\nRead the same order after a save. Check the revision, changed line IDs, exact spot counts, confirmed rates, computed totals, and unresolved fields. For proposals, distinguish pending review from an applied order revision. For an export, verify the app-issued file and its order revision when asked.\n\n---\n\n# Working market orders\n\nStart with the saved app order, campaign budgets and policy. A browser preview may contain uncommitted edits. Verify the app revision before using an order as saved evidence.\n\nUse the app's verified rates and schedule constraints. Report the values the app marks missing. Read back the saved order and verify the scope, accepted quantities, line totals and applicable fees after the authorized save. Keep intentionally omitted or unpriced items visible.", "retired": false}$library$::jsonb,'save'),
  ('instruction:plan-final-fore-campaign',1,$library${"title": "Campaign planning", "type": "skill", "body": "# Plan a Final Fore campaign\n\nUse [Final Fore order rules](../fill-final-fore-orders/references/orders-and-research.md) for every live order decision.\n\n1. Resolve the exact saved campaign, year and market. Read the app's allocations, holds, available budget, flight, channel restrictions and applicable buying policy. A market without a saved order can still have a campaign allocation.\n2. Evaluate only verified app pricing, inventory, delivery estimates and schedules. Report the exact missing field if a proposed line or allocation cannot be supported. Treat a budget or modeled delivery as planning information.\n3. Summarize the available budget and evidence in chat. Use the app to create or change a campaign or order when the requested action is supported and authorized. If the market connector cannot do it, link to the app workflow and identify the remaining action.", "retired": false}$library$::jsonb,'save'),
  ('instruction:review-final-fore-digital-schedule',1,$library${"title": "Digital schedule review", "type": "skill", "body": "# Review a Final Fore digital schedule\n\nUse [Final Fore order rules](../fill-final-fore-orders/references/orders-and-research.md) for every live order decision.\n\n1. Read the Digital and Broadcast sections of the same saved order and the app's approved market scope, flight, budget and applicable fee policy.\n2. Use [Digital evidence](../analyze-final-fore-digital-evidence/SKILL.md) to assess eligible options. Use verified current app values for pricing, delivery and dates. Report missing or conflicting records before proposing a priced change.\n3. Summarize the impact on fee-inclusive spend and scheduled delivery. Stage supported changes through the app review, and verify the saved revision after the buyer applies. Use the app for client order output. See [market review guidance](references/market-order-layout.md).\n\n---\n\n# Market order review\n\nUse the app's full market order and proposal review. In chat, explain the recommended change, its verified budget and delivery effect, and what still needs a decision. If one section is unavailable, say that. Leave order output and layout to Final Fore.", "retired": false}$library$::jsonb,'save'),
  ('instruction:order-context',1,$library${"title": "Order context", "type": "connector", "body": "Use the supplied client, campaign, market, order and editing section. Read get_market_context for the saved revision and published client settings. Separate client preferences from verified order inputs.", "retired": false}$library$::jsonb,'save'),
  ('instruction:verified-inputs',1,$library${"title": "Verified order inputs", "type": "connector", "body": "Use verified Final Fore database records and app-calculated values for prices, CPMs, fees, delivery and scheduling. Verify the exact quote row and period. Name a missing input and leave the decision unresolved. Past purchases and measured performance are comparisons, not current quotes.", "retired": false}$library$::jsonb,'save'),
  ('instruction:source-cross-checks',1,$library${"title": "Outside source cross-checks", "type": "connector", "body": "Inspect workbooks, files, correspondence or websites when the buyer asks for a separate cross-check. Report differences separately. Use the app database to price and schedule the order.", "retired": false}$library$::jsonb,'save'),
  ('instruction:order-approval',1,$library${"title": "Order changes and approval", "type": "connector", "body": "Use the app review flow for placement changes on the editing side of the order. The buyer applies the exact reviewed proposal. Verify the saved revision and changed fields before reporting a successful save.", "retired": false}$library$::jsonb,'save'),
  ('instruction:order-export',1,$library${"title": "Order export", "type": "connector", "body": "Use Final Fore’s print or issued PDF workflow for the selected saved revision. Report the status returned by the app.", "retired": false}$library$::jsonb,'save');
update public.ff_library_records set draft_revision=1 where id like 'instruction:%';

commit;

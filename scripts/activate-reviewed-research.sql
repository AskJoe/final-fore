-- Run inside one transaction. Use with the privately captured order guard before and after.
set local lock_timeout='3s';
do $publish$
declare
 r public.ff_research_releases%rowtype;
 current_metadata jsonb;
 applied integer;
begin
 select * into strict r from public.ff_research_releases where release_id='epic3-repair-20261217' for update;
 if r.activated_at is not null then raise exception 'Already published'; end if;
 select to_jsonb(p) into strict current_metadata from public.ff_radio_workbook_publications p
   where batch_key=r.batch_key for update;
 if current_metadata is distinct from r.previous_radio or not exists (
   select 1 from public.ff_broadcast_research_sheets where batch_key=r.batch_key and sheet='radio'
   and radio_version=current_metadata->>'source_version' and imported_at=(current_metadata->>'source_imported_at')::timestamptz for update)
   then raise exception 'Radio source changed'; end if;
 if (select count(*) from public.ff_tv_rows where batch_key=r.release_id)<>12274
   or (select count(*) from public.ff_radio_rows where version=r.radio_version)<>87309
   then raise exception 'Staging incomplete'; end if;
 if (select md5(string_agg(f.id::text||f.market_id||f.state||f.sha256,'' order by f.id)) from public.ff_research_files f
   join public.ff_research_conversations c on c.id=f.conversation_id where f.state='ready' and f.market_id like 'epic3-%'
   and c.manifest->>'campaignKey'='2027-research' and c.manifest->>'clientId'='epic3' and r.receipt_decisions ? f.sha256)
   is distinct from '40f5ba9534b2319ac5e33e0697b48b8d' then raise exception 'Research intake changed'; end if;
 update public.ff_research_receipts f set disposition=e.value->>0, category=e.value->>1,checked_at=now()
   from jsonb_each(r.receipt_decisions)e where f.sha256=e.key and f.disposition='pending';
 get diagnostics applied = row_count;
 if applied<>r.receipt_count then raise exception 'Receipts changed %',applied; end if;
 update public.ff_broadcast_research_sheets set batch_key=r.release_id||'/previous'
   where batch_key=r.batch_key and sheet='tv' and md5(content::text)=r.source_tv;
 if not found then raise exception 'TV source changed'; end if;
 update public.ff_broadcast_research_sheets set batch_key=r.batch_key,imported_at=now()
   where batch_key=r.release_id and sheet='tv';
 if not found then raise exception 'Missing TV candidate'; end if;
 update public.ff_radio_workbook_publications p set publication_version=r.radio_version,published_at=now(),
   workbook_metadata=p.workbook_metadata||jsonb_build_object('totals',v.header->'totals','sources',(p.workbook_metadata->'sources')||r.radio_sources)
   from public.ff_radio_versions v where p.batch_key=r.batch_key and v.version=r.radio_version;
 if not found then raise exception 'Missing radio candidate'; end if;
 if (public.ff_radio_workbook_page(r.batch_key,'','EPIC3','','','','',1)->>'total')::int is distinct from 87309
 or (public.ff_tv_workbook_page(r.batch_key,'','EPIC3','','','','',1)->>'total')::int is distinct from 12274
 then raise exception 'Live page count mismatch'; end if;
 update public.ff_research_releases set activated_at=now() where release_id=r.release_id;
end $publish$;
select public.ff_broadcast_intake_status();

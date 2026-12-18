set local jit=off;
set local join_collapse_limit=4;
set local standard_conforming_strings=on;
-- Private inputs are inserted as JSON literals by render-research-release.py.
-- Run this stage in one transaction. It does not change the active workbook.
create temporary table ff_inputs on commit drop as select
  __sources__::jsonb registry, __tv__::jsonb tv, __radio__::jsonb radio, __held__::jsonb held;
create temporary table ff_src on commit drop as
select f.id,f.market_id,f.sha256,f.name,entry.value->>0 disposition,entry.value->>1 category,
 jsonb_build_object('id',f.id,'marketId',f.market_id,'name',f.name,'market',m->>'displayName',
 'rep',c.recipient->>'name','firm',c.manifest->>'firmName') file
from ff_inputs i cross join lateral jsonb_each(i.registry) entry
join public.ff_research_files f on f.sha256=entry.key
join public.ff_research_conversations c on c.id=f.conversation_id
cross join lateral jsonb_array_elements(c.manifest->'markets') x(m)
where f.state='ready' and f.market_id like 'epic3-%' and m->>'marketId'=f.market_id
 and c.manifest->>'campaignKey'='2027-research' and c.manifest->>'clientId'='epic3';
create unique index on ff_src(id);
create index on ff_src(sha256);
do $pre$
begin
 if (select count(distinct sha256) from ff_src)<>866 or (select count(*) from ff_src)<>980
   or (select md5(string_agg(id::text||market_id||'ready'||sha256,'' order by id)) from ff_src)<>'40f5ba9534b2319ac5e33e0697b48b8d'
   then raise exception 'Manifest changed. Reconcile the source set.'; end if;
 if exists(select 1 from ff_src where disposition in ('tv','radio') and (nullif(file->>'rep','') is null or nullif(file->>'firm','') is null))
   then raise exception 'Missing file attribution'; end if;
 if (select count(*) from public.ff_tv_rows where batch_key='epic3/2027-research')<>12185
   or (select count(*) from public.ff_radio_rows where version='cf88c721ddb9ddfc5d4162711f30102cae5029f7a38e0d67ba27f1ee5fb5e11b')<>76003
   then raise exception 'Unexpected publication size'; end if;
end $pre$;

insert into public.ff_research_releases
 (release_id,batch_key,source_tv,source_radio,radio_version,receipt_count,tv_added,radio_added,held_quotes,receipt_decisions,radio_sources,previous_radio)
select 'epic3-repair-20261217','epic3/2027-research',md5(b.content::text),p.publication_version,
 encode(sha256(convert_to(p.publication_version||i.radio::text||'epic3-repair-20261217','UTF8')),'hex'),
 980,89,11306,i.held,i.registry,(select jsonb_object_agg(sha256,jsonb_build_object('files',jsonb_build_array(file))) from ff_src where disposition='radio'),to_jsonb(p)
from public.ff_radio_workbook_publications p join public.ff_broadcast_research_sheets b using(batch_key)
cross join ff_inputs i where p.batch_key='epic3/2027-research' and b.sheet='tv'
 and p.publication_version='cf88c721ddb9ddfc5d4162711f30102cae5029f7a38e0d67ba27f1ee5fb5e11b';
create temporary table ff_rel on commit drop as select * from public.ff_research_releases where release_id='epic3-repair-20261217';
-- Only uniquely reviewed file identities, never all rows from the old shared market.
create temporary table ff_map(prefix text primary key,mid text,label text) on commit drop;
insert into ff_map select unnest(array['b9a15544','d8db11a7','beb319c0','33bada92','805fa7ac','9002f2ec','293c2af5','f1b1a6a1','5d52e4fe']),'epic3-buffalo-east','Buffalo East'
union all select unnest(array['a2d5eee6','c6fa8117','52017e92','19fd4272','592fea32','f330449e','3ad2c471','fc7a2a6c','25315470','7d703dba','faf9987e','2f6e101d','c2f2aa1d']),'epic3-rochester','Rochester'
union all select unnest(array['2d130c47','65b102bc','662e0640','8cf4749e']),'epic3-davenport','Davenport, IA';
do $sources$
begin
 if exists(select prefix from ff_map left join ff_src on left(sha256,8)=prefix group by prefix having count(distinct sha256)<>1)
 then raise exception 'Missing or ambiguous source mapping'; end if;
end $sources$;
-- Add the spot duration only when the rate sheet itself has an explicit header.
create temp table ff_duration(prefix text primary key,locator text) on commit drop;
insert into ff_duration values ('2bc687be','AVAIL!H8'),('52017e92','AVAIL!G8'),('0e92b1f5','AVAIL!H8'),
 ('07b63c98','AVAIL!H8'),('7f5d2593','D9'),('ff772677','Sheet3!C8'),('b5b9ad1c','Sheet3!C8'),
 ('1cd91b60','Sheet3!C8'),('c6841537','Sheet3!C8');

with was as (
 select r.ordinal, r.body as b,left(r.body->'sourceKeys'->>0,8) h
 from public.ff_tv_rows r where batch_key='epic3/2027-research'
), mapped as (
 select ordinal,h,case when m.mid is not null then b||jsonb_build_object('market',m.label,'sourceMarketId',m.mid,'submittedMarketId',b->>'sourceMarketId') else b end b
 from was left join ff_map m on m.prefix=h and b->>'sourceMarketId'='epic3-rochester-buffalo'
), sized as (
 select ordinal,h,case when d.locator is null then b else jsonb_set(b,'{cells,9}','":30"')||jsonb_build_object('lengthSource',d.locator) end b
 from mapped left join ff_duration d on d.prefix=h and coalesce(b->'cells'->>9,'')='' and b->'cells'->16->'value' is not null
), revised as (
 select ordinal,case
 when h='0e92b1f5' and b->'cells'->16->'value' is not null then jsonb_set(b,'{cells,12}','"TV availability"')
 when b->'cells'->>13='WLS-TV' and b->'cells'->>12='TV availability' and b->>'sourceMarketId'='epic3-chicagoland'
 then jsonb_set(b,'{cells,25}','"Earlier WLS quote. See the November 23 revision. Verify any unmatched show."')||'{"avail":false,"researchHold":true}'::jsonb
 when h='d6b52a89' and b->'cells'->>12='TV audience trend' and b->'cells'->16->'value' is not null
 then jsonb_set(b,'{cells,25}','"Trend comparison only. Use the matching KWWL availability."')||'{"avail":false,"researchHold":true}'::jsonb
 else b end as body from sized
), all_rows as (select jsonb_agg(body order by ordinal) b from revised),
 added as (select jsonb_object_agg(sha256,jsonb_build_object('files',jsonb_build_array(file))) a from ff_src where disposition='tv')
insert into public.ff_broadcast_research_sheets(batch_key,sheet,content)
select 'epic3-repair-20261217','tv',content||jsonb_build_object('rows',r.b||i.tv,'sources',(content->'sources')||a.a,
 'totals',(content->'totals')||jsonb_build_object('files',(content->'totals'->>'files')::int+3,'submissions',(content->'totals'->>'submissions')::int+3,
 'values',(content->'totals'->>'values')::int+(select sum(case when t?'pricePeriods' then 5 else 2+case when t->'cells'->20->>'value' is null then 0 else 1 end end) from jsonb_array_elements(i.tv)t)))
from public.ff_broadcast_research_sheets cross join all_rows r cross join added a cross join ff_inputs i
where batch_key='epic3/2027-research' and sheet='tv';

-- Maintain the active radio version until the buyer-visible switch.
create temporary table ff_add_radio on commit drop as
select f.*,r->1='true'::jsonb hourly,r->2 data,
 l.label,
 (row_number() over (order by f.sha256)+(select max(attribution) from public.ff_radio_attributions a join ff_rel rel on a.version=rel.source_radio))::int att
from ff_inputs i cross join lateral jsonb_array_elements(i.radio) r join ff_src f on f.sha256=r->>0 and f.disposition='radio'
left join (select rr.body->>'sourceMarketId' mid,min(rr.market) label from public.ff_radio_rows rr join ff_rel rel on rr.version=rel.source_radio group by 1) l on l.mid=f.market_id;
do $radio$
begin
 if (select count(*) from ff_add_radio)<>51 or exists(select 1 from ff_add_radio where label is null)
 then raise exception 'Unresolved radio file'; end if;
end $radio$;
create temporary table ff_raw_radio on commit drop as
select x.att, x.market_id as submitted, coalesce(m.mid,x.market_id) market_id,coalesce(m.label,x.label) label, x.sha256, x.hourly, grp->>1 st,grp->>2 slot,obs->>0 book,
 case when obs->>0 like '%26-%' then obs->>0 when obs->>0 like '% SP26 %' then 'SP26'
 else to_char(to_date(substring(obs->>0 from ' ([A-Za-z]{3}26) '),'MonYY'),'YYYY-MM') end reading_period,(obs->>1)::int people,
 (grp->>0)||'!'||(obs->>2) loc,(76002+row_number() over (order by x.att,gn,onum))::integer ord,
 (76002+dense_rank() over (order by x.att,gn))::integer ser
from ff_add_radio x left join ff_map m on left(x.sha256,8)=m.prefix cross join lateral jsonb_array_elements(x.data) with ordinality g(grp,gn)
cross join lateral jsonb_array_elements(grp->3) with ordinality o(obs,onum);

insert into public.ff_radio_versions(version,total,header,options,fields)
select rel.radio_version,v.total+rel.radio_added,
 jsonb_set(v.header,'{totals}',(v.header->'totals')||jsonb_build_object('values',(v.header->'totals'->>'values')::int+rel.radio_added,'files',(v.header->'totals'->>'files')::int+51,'submissions',(v.header->'totals'->>'submissions')::int+51)),
 jsonb_build_object(
 'market',(select jsonb_agg(z order by z) from (select distinct market z from public.ff_radio_rows where version=v.version and coalesce(body->>'sourceMarketId','') not in ('','epic3-rochester-buffalo') union select label from ff_map) s),
 'firm',(select jsonb_agg(z order by z) from (select jsonb_array_elements_text(v.options->'firm') z union select file->>'firm' from ff_add_radio)s),
 'rep',(select jsonb_agg(z order by z) from (select jsonb_array_elements_text(v.options->'rep') z union select file->>'rep' from ff_add_radio)s),
 'client',v.options->'client'),v.fields
from public.ff_radio_versions v join ff_rel rel on v.version=rel.source_radio;
insert into public.ff_radio_attributions(version,attribution,files,rep,firm)
select rel.radio_version,attribution,files,rep,firm from public.ff_radio_attributions a join ff_rel rel on a.version=rel.source_radio
union all select rel.radio_version,f.att,jsonb_build_array(file),file->>'rep',file->>'firm' from ff_add_radio f cross join ff_rel rel;

create temp table ff_rows_for_release on commit drop as
select r.ordinal,coalesce(m.label,r.market) market, r.client,r.attribution,r.ranks,r.series,r.occurrence,r.period,r.rated,
case when m.mid is not null then r.body||jsonb_build_object('market',m.label,'sourceMarketId',m.mid,'submittedMarketId',r.body->>'sourceMarketId') else r.body end as body
from public.ff_radio_rows r join ff_rel rel on r.version=rel.source_radio
left join ff_map m on left(r.body->'sourceKeys'->>0,8)=m.prefix and r.body->>'sourceMarketId' in ('','epic3-rochester-buffalo')
union all
select ord,label,'EPIC3',att,array_fill(0,array[25]),ser,0,reading_period,false,
 jsonb_build_object('client','EPIC3','id',encode(sha256(convert_to(sha256||'|'||loc,'UTF8')),'hex'),
 'sourceKeys',jsonb_build_array(sha256),'locator',loc,'sourceMarketId',market_id,'market',label,'period',reading_period,'submittedMarketId',submitted,
 'researchHold',true,'cells',jsonb_build_array(st,null,null,slot,reading_period,
 jsonb_build_object('raw',trim_scale(people::numeric/1000)::text,'unit','people','value',people,'locator',loc),
 null,null,'Adults 35-64',book,case when hourly then 'Rounded radio hourly' else 'Rounded radio trend' end,
 '','','Reported AQH (000). Rounded measurement, not a spot price.',null,null,null,null,null,null))
 from ff_raw_radio;
-- Preserve ranks for unchanged columns. Re-index columns receiving distinct new values.
create temporary table ff_labels on commit drop as
select r.ordinal,r.market,r.client,a.rep,a.firm,r.body->'cells'->>0 st,r.body->'cells'->>3 slot,
 r.body->'cells'->>4 book,(r.body->'cells'->5->>'value')::numeric aqh,r.body->'cells'->>8 demo,
 r.body->'cells'->>9 coverage,r.body->'cells'->>10 typ,r.body->'cells'->>13 note,a.files->0->>'name' file
from ff_rows_for_release r cross join ff_rel rel join public.ff_radio_attributions a on a.version=rel.radio_version
where a.attribution=r.attribution;
create index on ff_labels(ordinal);
do $ranks$
declare x record;
begin
 for x in select * from (values (1,'market'),(2,'client'),(3,'rep'),(4,'firm'),(5,'st'),(8,'slot'),(9,'book'),(10,'aqh'),(13,'demo'),(14,'coverage'),(15,'typ'),(18,'note'),(25,'file')) v(n,k)
 loop
  execute format('create temporary table rank_%s on commit drop as select ordinal,dense_rank() over(order by %I nulls first)::int-1 rk from ff_labels',x.n,x.k);
 end loop;
end $ranks$;
-- The null ranks on new audience-only observations match existing audience-only rows.
insert into public.ff_radio_rows(version,ordinal,market,client,attribution,ranks,series,occurrence,period,rated,body)
select rel.radio_version,r.ordinal,r.market,r.client,r.attribution,
array[k1.rk,k2.rk,k3.rk,k4.rk,k5.rk,r.ranks[6],r.ranks[7],k8.rk,k9.rk,k10.rk,r.ranks[11],r.ranks[12],k13.rk,k14.rk,k15.rk,r.ranks[16],r.ranks[17],k18.rk]||r.ranks[19:24]||k25.rk,
r.series,r.occurrence,r.period,r.rated,r.body
from ff_rows_for_release r cross join ff_rel rel
join rank_1 k1 using(ordinal) join rank_2 k2 using(ordinal) join rank_3 k3 using(ordinal) join rank_4 k4 using(ordinal)
join rank_5 k5 using(ordinal) join rank_8 k8 using(ordinal) join rank_9 k9 using(ordinal) join rank_10 k10 using(ordinal)
join rank_13 k13 using(ordinal) join rank_14 k14 using(ordinal) join rank_15 k15 using(ordinal) join rank_18 k18 using(ordinal)
join rank_25 k25 using(ordinal) order by r.ordinal;

do $validate$
declare v text:=(select radio_version from ff_rel);
begin
 if exists(select from ff_raw_radio where reading_period is null) or (select count(distinct body->>'id') from public.ff_tv_rows where batch_key='epic3-repair-20261217')<>12274
 or (select count(distinct body->>'id') from public.ff_radio_rows where version=v)<>87309
 or (select count(*) from public.ff_radio_rows where version=v and body->>'sourceMarketId' in ('','epic3-rochester-buffalo'))<>0
 or (select count(*) from public.ff_radio_rows where version=v and body->>'sourceMarketId'='epic3-davenport' and (body->'cells'->2->>'value')::numeric>0)<>62
 or (select count(*) from public.ff_tv_rows where batch_key='epic3-repair-20261217' and body->'sourceKeys'->>0 in (select sha256 from ff_src where disposition='tv'))<>89
 or (select count(*) from public.ff_tv_rows where batch_key='epic3-repair-20261217' and body->'sourceKeys'->>0 in (select sha256 from ff_src where disposition='hold'))<>0
 or (select jsonb_array_length(held_quotes) from ff_rel)<>59
 or exists(select 1 from public.ff_radio_rows r where version=v and array_length(ranks,1)<>25)
 then raise exception 'Research reconciliation failed. Publication not changed.'; end if;
end $validate$;
select release_id,radio_version,receipt_count,tv_added,radio_added,jsonb_array_length(held_quotes) held from ff_rel;

-- Run after the migrations in a disposable database.
begin;
insert into auth.users(id) values
 ('a0000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002');
insert into public.ff_members(user_id) values
 ('a0000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002');
insert into public.ff_library_editors(user_id) values ('a0000000-0000-4000-8000-000000000001');
insert into public.ff_records(id,kind,version,payload) values
 ('directory','workbook',1,'{"clients":[{"id":"fixture-a","marketIds":["fixture-market-a"]},{"id":"fixture-b","marketIds":["fixture-market-b"]}]}')
 on conflict(id) do update set payload=excluded.payload;
set local role service_role;
do $$
declare editor uuid:='a0000000-0000-4000-8000-000000000001';
  reader uuid:='a0000000-0000-4000-8000-000000000002';
  before_a jsonb; before_b jsonb; result jsonb;
begin
  if jsonb_array_length(public.ff_library_read(editor)->'records')<>11
    or jsonb_array_length(public.ff_library_read(reader)->'records')<>0 then
    raise exception 'Seeded instructions must start as editor-only drafts'; end if;
  begin
    perform public.ff_library_write(reader,'instruction:order-context','publish',1);
    raise exception 'Reader could publish';
  exception when insufficient_privilege then null;
  end;
  before_a:=public.ff_order_assistant_versions('fixture-market-a');
  before_b:=public.ff_order_assistant_versions('fixture-market-b');
  perform public.ff_library_write(editor,'client:fixture-a','save',0,'{"audience":"Adults 35–64"}');
  if public.ff_order_assistant_versions('fixture-market-a')<>before_a
    or public.ff_library_published('fixture-a')->'client'<>'null'::jsonb
    or public.ff_library_read(reader,'client:fixture-a')->'record'<>'null'::jsonb then
    raise exception 'Draft escaped the editor'; end if;
  perform public.ff_library_write(editor,'client:fixture-a','publish',1);
  if public.ff_order_assistant_versions('fixture-market-a')=before_a
    or public.ff_order_assistant_versions('fixture-market-b')<>before_b
    or public.ff_library_published('fixture-b')->'client'<>'null'::jsonb then
    raise exception 'Client publication did not stay in scope'; end if;
  result:=public.ff_library_read(reader,'client:fixture-a');
  if result#>>'{record,published,content,audience}' is distinct from 'Adults 35–64'
    or result#>'{record,draft}'<>'null'::jsonb then raise exception 'Published client record missing'; end if;
  begin
    perform public.ff_library_write(editor,'client:fixture-a','save',1,'{"audience":"Conflicting draft"}');
    raise exception 'Stale library edit succeeded';
  exception when sqlstate 'PT409' then null;
  end;
  perform public.ff_library_write(editor,'instruction:order-context','publish',1);
  if not (public.ff_order_assistant_versions('fixture-market-b')->'library') ? 'instruction:order-context'
    or jsonb_array_length(public.ff_library_published('fixture-a')->'instructions')<>1 then
    raise exception 'Published instruction missing'; end if;
  perform public.ff_library_write(editor,'instruction:order-context','save',2,'{"title":"New title","body":"Draft text","type":"connector","retired":false}');
  perform public.ff_library_write(editor,'instruction:order-context','restore',3,null,1);
  result:=public.ff_library_read(editor,'instruction:order-context',3);
  if result#>>'{record,selectedVersion,content,body}' is distinct from 'Draft text'
    or result#>>'{record,draft,content,title}' is distinct from 'Order context' then
    raise exception 'Version preview or restore failed'; end if;
  perform public.ff_library_write(editor,'instruction:order-context','save',4,'{"title":"Order context","body":"Retired record","type":"connector","retired":true}');
  perform public.ff_library_write(editor,'instruction:order-context','publish',5);
  if jsonb_array_length(public.ff_library_published('fixture-a')->'instructions')<>0
    or public.ff_library_read(reader,'instruction:order-context')->'record'<>'null'::jsonb then
    raise exception 'Retired instruction escaped the editor'; end if;
end;
$$;
rollback;

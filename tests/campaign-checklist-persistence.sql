-- Run against a disposable database with the Final Fore membership and checklist migrations applied.
begin;
insert into auth.users(id) values
 ('90c631f3-d5a2-4419-b802-a5f9033e7241'), ('3f8a4de1-402d-4ac1-9dde-bfaeafa9ab9a');
insert into public.ff_members(user_id) values
 ('90c631f3-d5a2-4419-b802-a5f9033e7241'), ('3f8a4de1-402d-4ac1-9dde-bfaeafa9ab9a');
insert into public.ff_records(id,kind,version,payload) values
 ('campaign:e66c7d0c-f4e7-41bf-aec7-84ad4bfd2328','campaign',1,'{"workflow":"broadcast","markets":[{"marketId":"test-austin"}]}'),
 ('campaign:6fe02b5b-428d-4c1b-9c72-43fea07da07a','campaign',1,'{"workflow":"broadcast","markets":[{"marketId":"test-boise"}]}');

set local role service_role;
do $$
declare
  campaign constant uuid := 'e66c7d0c-f4e7-41bf-aec7-84ad4bfd2328';
  alice constant uuid := '90c631f3-d5a2-4419-b802-a5f9033e7241';
  bob constant uuid := '3f8a4de1-402d-4ac1-9dde-bfaeafa9ab9a';
  saved jsonb;
begin
  saved := public.ff_set_campaign_checklist(campaign,'test-austin','','research','done',0,alice,'alice@example.test');
  if (saved->>'revision')::int <> 1 or saved->>'value' <> 'done' then raise exception 'First save failed'; end if;
  saved := public.ff_set_campaign_checklist(campaign,'test-austin','','research','open',1,bob,'bob@example.test');
  if (saved->>'revision')::int <> 2 or saved->>'updated_by' <> bob::text then raise exception 'Second member update failed'; end if;

  begin
    perform public.ff_set_campaign_checklist(campaign,'test-austin','','research','done',1,alice,'alice@example.test');
    raise exception 'Stale write was accepted';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    perform public.ff_set_campaign_checklist(campaign,'test-boise','','research','done',0,alice,'alice@example.test');
    raise exception 'Wrong campaign market accepted';
  exception when sqlstate 'PT404' then null;
  end;
  begin
    perform public.ff_set_campaign_checklist(campaign,'test-austin','','rates','done',0,
      'b858f7ed-d3eb-4c83-a51d-ec5b3699eba5','outsider@example.test');
    raise exception 'Non-member write accepted';
  exception when sqlstate 'PT403' then null;
  end;
  saved := public.ff_set_campaign_checklist(campaign,'test-austin','','research','auto',2,alice,'alice@example.test');
  if (saved->>'revision')::int <> 3 or saved->>'value' <> 'auto' then raise exception 'Reset failed'; end if;
  perform public.ff_set_campaign_checklist(campaign,'test-austin','','rates','na',0,bob,'bob@example.test');
  perform public.ff_set_campaign_checklist(campaign,'test-austin','','notes','Verify the rate.',0,bob,'bob@example.test');
end;
$$;

reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','3f8a4de1-402d-4ac1-9dde-bfaeafa9ab9a',true);
do $$
begin
  if (select count(*) from public.ff_campaign_checklist) <> 3 then raise exception 'Second teammate cannot read shared checklist'; end if;
  if not exists(select 1 from public.ff_campaign_checklist where item='research' and value='auto' and revision=3) then
    raise exception 'Auto reset was lost';
  end if;
  if not exists(select 1 from public.ff_campaign_checklist where item='notes' and value='Verify the rate.') then
    raise exception 'Team note was lost';
  end if;
  if (select version from public.ff_records where id='campaign:e66c7d0c-f4e7-41bf-aec7-84ad4bfd2328') <> 1 then
    raise exception 'Campaign revision changed';
  end if;
  begin
    update public.ff_campaign_checklist set value='done';
    raise exception 'Browser role can write directly';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.ff_set_campaign_checklist('e66c7d0c-f4e7-41bf-aec7-84ad4bfd2328','test-austin','','research','done',3,
      '90c631f3-d5a2-4419-b802-a5f9033e7241','forged@example.test');
    raise exception 'Browser role can spoof the verified actor';
  exception when insufficient_privilege then null;
  end;
end;
$$;
select set_config('request.jwt.claim.sub','b858f7ed-d3eb-4c83-a51d-ec5b3699eba5',true);
do $$
begin
  if exists(select 1 from public.ff_campaign_checklist) then raise exception 'Non-member could read campaign checklist'; end if;
end;
$$;
reset role;
set local role anon;
do $$
begin
  begin
    perform 1 from public.ff_campaign_checklist;
    raise exception 'Anonymous role can read the campaign checklist';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.ff_set_campaign_checklist('e66c7d0c-f4e7-41bf-aec7-84ad4bfd2328','test-austin','','research','done',3,
      '90c631f3-d5a2-4419-b802-a5f9033e7241','forged@example.test');
    raise exception 'Anonymous role can write to the campaign checklist';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;
rollback;
select 'PASS: shared revisions, reset, note, campaign membership and anonymous write protections' as result;

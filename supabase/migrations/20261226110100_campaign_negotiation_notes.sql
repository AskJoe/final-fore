begin;
-- Notes can exist before a price is proposed. Retain the range check on entered rates.
alter table public.ff_campaign_negotiations alter column rate drop not null;
notify pgrst,'reload schema';
commit;

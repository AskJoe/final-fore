-- Weekly measured outcomes from the reporting source. Order terms and research stay in their existing records.
create table public.ff_digital_performance_weeks (
  client_id text not null check (client_id <> ''),
  market_id text check (market_id <> ''),
  product_name text,
  vendor text,
  check ((product_name is null and vendor is null) or
    (product_name is not null and btrim(product_name) <> '' and vendor is not null and btrim(vendor) <> '')),
  source_market text not null check (source_market <> ''),
  source_channel text not null check (source_channel <> ''),
  week_start date not null,
  week_end date not null check (week_end = week_start + 6),
  impressions numeric check (impressions >= 0 and impressions < 'Infinity'::numeric),
  website_sessions numeric check (website_sessions >= 0 and website_sessions < 'Infinity'::numeric),
  completed_form_fill_leads numeric check (completed_form_fill_leads >= 0 and completed_form_fill_leads < 'Infinity'::numeric),
  sessions_review text check (sessions_review <> '' and website_sessions is not null),
  leads_review text check (leads_review <> ''),
  impressions_review text check (impressions_review <> ''),
  workbook_id text not null check (workbook_id ~ '^[A-Za-z0-9_-]+$'),
  sheet_id integer not null check (sheet_id >= 0),
  sheet_name text not null check (sheet_name <> ''),
  source_range text not null check (source_range ~ '^[A-Z]+[1-9][0-9]*:[A-Z]+[1-9][0-9]*$'),
  sessions_cell text not null check (sessions_cell ~ '^[A-Z]+[1-9][0-9]*$'),
  primary key (workbook_id, sheet_id, source_market, source_channel, week_start),
  check (impressions is not null or website_sessions is not null or completed_form_fill_leads is not null)
);

create index ff_digital_performance_market_weeks
  on public.ff_digital_performance_weeks (client_id, market_id, week_start, source_market, source_channel);

alter table public.ff_digital_performance_weeks enable row level security;
revoke all on public.ff_digital_performance_weeks from public, anon, authenticated;
grant select on public.ff_digital_performance_weeks to service_role;

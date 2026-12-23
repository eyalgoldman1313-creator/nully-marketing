-- Nully marketing system: core schema. Lives in schema "mkt" (not exposed through the Supabase REST API).
create schema if not exists mkt;

create type mkt.mode as enum ('organic','paid','owned');
create type mkt.platform as enum ('meta','instagram','facebook','tiktok','google','youtube','linkedin','x','site','ai_engines','email','sms','whatsapp');
create type mkt.proposal_status as enum ('pending','approved','rejected','edited','executed','failed','expired');

-- Channel matrix: every record hangs off one (mode, platform) cell.
create table mkt.channels (
  id smallserial primary key,
  mode mkt.mode not null,
  platform mkt.platform not null,
  owner_agent text not null,
  priority text not null default 'medium',
  active boolean not null default true,
  unique (mode, platform)
);

create table mkt.campaigns (
  id bigserial primary key,
  channel_id smallint not null references mkt.channels(id),
  external_id text,
  name text not null,
  objective text,
  status text,
  daily_budget_ils numeric(12,2),
  started_at date,
  ended_at date,
  created_at timestamptz not null default now(),
  unique (channel_id, external_id)
);

create table mkt.creatives (
  id bigserial primary key,
  channel_id smallint not null references mkt.channels(id),
  campaign_id bigint references mkt.campaigns(id),
  external_id text,
  format text,
  hook text,
  copy_text text,
  cta text,
  offer text,
  asset_url text,
  compliance_status text not null default 'unchecked',
  created_by_agent text,
  created_at timestamptz not null default now()
);

-- Long format daily metrics: one row per date x entity x metric.
create table mkt.metrics_daily (
  day date not null,
  channel_id smallint not null references mkt.channels(id),
  entity_type text not null,           -- account | campaign | creative | post | flow | page | prompt
  entity_id text not null,
  metric text not null,                -- spend_ils, impressions, clicks, orders, subs_new, revenue_ils, ...
  value numeric not null,
  source text not null,
  loaded_at timestamptz not null default now(),
  primary key (day, channel_id, entity_type, entity_id, metric)
);

-- Commerce (from Shopify + subscription app)
create table mkt.customers_lifecycle (
  customer_id text primary key,
  stage text not null,                 -- visitor_lead | first_order | subscriber | churn_risk | churned | winback
  first_order_at timestamptz,
  acquisition_channel_id smallint references mkt.channels(id),
  utm_source text, utm_medium text, utm_campaign text,
  household_size smallint,
  updated_at timestamptz not null default now()
);

create table mkt.orders (
  order_id text primary key,
  customer_id text,
  created_at timestamptz not null,
  total_ils numeric(12,2),
  is_subscription boolean,
  variant text,
  utm_source text, utm_medium text, utm_campaign text,
  attributed_channel_id smallint references mkt.channels(id)
);

-- Audience
create table mkt.audience_signals (
  id bigserial primary key,
  channel_id smallint not null references mkt.channels(id),
  external_id text,
  posted_at timestamptz,
  kind text,                           -- comment | dm | mention | review
  text_excerpt text,
  sentiment smallint,                  -- -1 / 0 / 1
  topic text,
  needs_reply boolean default false
);

-- Owned / direct marketing
create table mkt.email_flows (
  id serial primary key,
  name text not null,
  lifecycle_stage text not null,       -- welcome | abandoned_cart | abandoned_checkout | post_purchase | renewal | churn_save | winback | review | referral
  channel_id smallint not null references mkt.channels(id),
  status text not null default 'draft'
);

create table mkt.email_sends (
  id bigserial primary key,
  flow_id int references mkt.email_flows(id),
  campaign_name text,
  sent_at timestamptz,
  recipients int, opens int, clicks int, orders int, revenue_ils numeric(12,2), unsubscribes int
);

-- Visibility
create table mkt.seo_keywords (
  keyword text primary key,
  intent text,
  target_url text,
  priority smallint default 2
);

create table mkt.geo_prompts (
  id serial primary key,
  prompt text not null unique,
  language text not null default 'he',
  topic text
);

create table mkt.geo_results (
  id bigserial primary key,
  prompt_id int not null references mkt.geo_prompts(id),
  engine text not null,                -- chatgpt | gemini | perplexity | claude | google_ai_overview
  checked_at timestamptz not null default now(),
  nully_mentioned boolean not null,
  nully_rank smallint,
  cited_url text,
  competitors_mentioned text[],
  tone text
);

-- Competitors (imported from social-intel-dashboard)
create table mkt.competitors (
  id text primary key,
  name text not null,
  he_name text,
  domain text,
  grp text not null,                   -- niche | reference
  category text,
  meta_page_ids text[]
);

create table mkt.competitor_ads (
  id text primary key,                 -- same id as social-intel-dashboard creatives.json
  brand_id text references mkt.competitors(id),
  source text,                         -- meta | tiktok | organic | google
  platform text,
  format text,
  status text,
  start_date date,
  post_date date,
  days_active int,
  days_since_posted int,
  copy_text text,
  hook text,
  cta text,
  offer text,
  language text,
  creative_notes text,
  library_url text,
  post_url text,
  views bigint, likes bigint, comments bigint, shares bigint,
  imported_at timestamptz not null default now()
);

create table mkt.competitor_emails (
  id text primary key,                 -- AgentMail thread id
  brand_id text references mkt.competitors(id),
  sender text,
  subject text,
  received_at timestamptz,
  offer text,
  hook text,
  analysis jsonb
);

-- Control plane
create table mkt.agents (
  id text primary key,                 -- e.g. a00-orchestrator
  name_he text not null,
  model text not null,
  schedule text,
  autonomy text not null,
  active boolean not null default false
);

create table mkt.agent_runs (
  id bigserial primary key,
  agent_id text not null references mkt.agents(id),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running',
  input_tokens int, output_tokens int, cost_usd numeric(10,4),
  summary text
);

create table mkt.proposals (
  id bigserial primary key,
  agent_id text not null references mkt.agents(id),
  channel_id smallint references mkt.channels(id),
  title text not null,
  action jsonb not null,               -- what the executor would do
  rationale text,
  expected_impact text,
  confidence numeric(3,2),
  compliance_status text not null default 'unchecked',
  status mkt.proposal_status not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_note text,
  executed_at timestamptz,
  result jsonb
);

create table mkt.budget_plans (
  id serial primary key,
  period_start date not null,
  period_end date not null,
  channel_id smallint not null references mkt.channels(id),
  budget_ils numeric(12,2) not null,
  daily_cap_ils numeric(12,2),
  status text not null default 'draft'
);

create table mkt.experiments (
  id serial primary key,
  channel_id smallint references mkt.channels(id),
  hypothesis text not null,
  variant_a text, variant_b text,
  metric text, min_sample int,
  status text not null default 'planned',
  result text
);

create table mkt.events_calendar (
  name text not null,
  start_date date not null,
  end_date date,
  type text,
  relevance text,
  note text,
  primary key (name, start_date)
);

-- Lock everything down: no access through the public API roles.
revoke all on schema mkt from anon, authenticated;

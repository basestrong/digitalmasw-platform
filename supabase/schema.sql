-- DigitalMasW OS — Production Supabase Postgres Schema
-- Mirrors multi-tenant client workspace isolation, forever-rollover credit ledger,
-- CRM leads, automation workflows, hosted landing pages, portals, and academy progress.

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  source_attribution text,
  created_at timestamptz not null default now()
);

-- 2. Agency Workspaces
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null default 'My Agency Workspace',
  plan text not null default 'free' check (plan in ('free', 'discovery', 'agency')),
  credit_balance integer not null default 100 check (credit_balance >= 0),
  daily_credit_limit integer not null default 500,
  razorpay_customer_id text,
  razorpay_subscription_id text,
  plan_renews_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  invited_email text not null,
  role text not null default 'editor' check (role in ('owner', 'admin', 'editor', 'viewer')),
  status text not null default 'active' check (status in ('pending', 'active')),
  created_at timestamptz not null default now()
);

-- 3. Immutable Credit Ledger (reserve -> commit / auto-refund + forever rollover)
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('trial_grant', 'plan_grant', 'reserve', 'commit', 'refund', 'rollover')),
  amount integer not null, -- positive for grants/refunds, negative for reservations
  module text not null,
  reference_id text,
  note text,
  created_at timestamptz not null default now()
);

-- 4. Client Workspaces (Per-client isolation)
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  trade text not null default 'Local Business',
  city text not null default '',
  offer text not null default '',
  brand_tone text not null default 'Friendly, persuasive, clear',
  brand_notes text not null default '',
  whatsapp_number text not null default '',
  baseline_enquiries integer not null default 0,
  baseline_bookings integer not null default 0,
  public_slug text not null unique,
  portal_token text not null unique,
  retainer_inr integer not null default 30000,
  created_at timestamptz not null default now()
);

-- 5. Generated Deliverables & Hosted Landing Pages
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  studio text not null check (studio in (
    'research', 'ads', 'image', 'video', 'website', 'voice', 'presentation', 'proposal', 'report', 'ask'
  )),
  title text not null,
  prompt text not null,
  content text not null,
  image_url text,
  metadata jsonb not null default '{}'::jsonb,
  credits_used integer not null default 0,
  created_at timestamptz not null default now()
);

-- 6. CRM Leads, Tasks & Appointments
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  name text not null,
  phone text not null default '',
  email text not null default '',
  message text not null default '',
  source text not null default 'landing_page',
  stage text not null default 'new' check (stage in ('new', 'contacted', 'booked', 'won', 'lost')),
  ai_reply_draft text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  due_date text not null default '',
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  lead_name text not null,
  scheduled_for text not null,
  channel text not null default 'Call',
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 7. Invoices & Automation Workflows
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  invoice_number text not null,
  amount_inr integer not null,
  gst_rate integer not null default 18,
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid')),
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.workflows (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid references public.clients(id) on delete cascade,
  name text not null,
  trigger_event text not null default 'new_lead',
  channel text not null default 'whatsapp_draft',
  webhook_url text not null default '',
  template_prompt text not null default '',
  enabled boolean not null default true,
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);

-- 8. DigitalMasW Academy Progress
create table if not exists public.academy_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- Enable Row-Level Security on all tenant tables
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.clients enable row level security;
alter table public.assets enable row level security;
alter table public.leads enable row level security;
alter table public.tasks enable row level security;
alter table public.appointments enable row level security;
alter table public.invoices enable row level security;
alter table public.workflows enable row level security;
alter table public.academy_progress enable row level security;

-- Helper RLS predicate for workspace membership
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.workspaces w where w.id = ws_id and w.owner_id = auth.uid()
  ) or exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = ws_id and wm.user_id = auth.uid() and wm.status = 'active'
  );
$$;

create policy "profiles_self" on public.profiles for all using (id = auth.uid());
create policy "workspaces_member" on public.workspaces for all using (public.is_workspace_member(id));
create policy "members_access" on public.workspace_members for all using (public.is_workspace_member(workspace_id));
create policy "credits_access" on public.credit_transactions for select using (public.is_workspace_member(workspace_id));
create policy "clients_access" on public.clients for all using (public.is_workspace_member(workspace_id));
create policy "assets_access" on public.assets for all using (public.is_workspace_member(workspace_id));
create policy "leads_access" on public.leads for all using (public.is_workspace_member(workspace_id));
create policy "tasks_access" on public.tasks for all using (public.is_workspace_member(workspace_id));
create policy "appointments_access" on public.appointments for all using (public.is_workspace_member(workspace_id));
create policy "invoices_access" on public.invoices for all using (public.is_workspace_member(workspace_id));
create policy "workflows_access" on public.workflows for all using (public.is_workspace_member(workspace_id));
create policy "academy_self" on public.academy_progress for all using (user_id = auth.uid());

-- 9. Meta Ads AI Automation Configs & Campaigns
create table if not exists public.meta_configs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  ad_account_id text not null default '',
  page_id text not null default '',
  access_token_encrypted text not null default '',
  daily_budget_inr integer not null default 1000,
  auto_pause_cpl_inr integer not null default 250,
  autopilot_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.meta_campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  name text not null,
  objective text not null default 'OUTCOME_LEADS',
  status text not null default 'draft' check (status in ('draft', 'paused', 'active')),
  mode text not null default 'sandbox' check (mode in ('sandbox', 'live')),
  meta_campaign_id text,
  daily_budget_inr integer not null default 1000,
  target_cpl_inr integer not null default 250,
  audience_summary text not null default '',
  ad_variations jsonb not null default '[]'::jsonb,
  metrics jsonb not null default '{}'::jsonb,
  last_autopilot_note text not null default '',
  created_at timestamptz not null default now()
);

alter table public.meta_configs enable row level security;
alter table public.meta_campaigns enable row level security;
create policy "meta_configs_access" on public.meta_configs for all using (public.is_workspace_member(workspace_id));
create policy "meta_campaigns_access" on public.meta_campaigns for all using (public.is_workspace_member(workspace_id));

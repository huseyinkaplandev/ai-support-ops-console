create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('agent', 'lead', 'admin')),
  primary key (organization_id, user_id)
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  external_id text not null,
  subject text not null,
  status text not null check (status in ('open', 'waiting', 'resolved')),
  created_at timestamptz not null default now(),
  unique (organization_id, external_id)
);

create table if not exists public.action_approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  approved_by uuid not null references auth.users(id),
  action_type text not null check (action_type in ('tag', 'assign', 'escalate')),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.support_tickets enable row level security;
alter table public.action_approvals enable row level security;

create policy "members can view their organizations"
on public.organizations for select
using (exists (
  select 1 from public.organization_members member
  where member.organization_id = organizations.id and member.user_id = auth.uid()
));

create policy "members can view their organization membership"
on public.organization_members for select
using (user_id = auth.uid() or exists (
  select 1 from public.organization_members member
  where member.organization_id = organization_members.organization_id
    and member.user_id = auth.uid()
    and member.role in ('lead', 'admin')
));

create policy "members can view organization tickets"
on public.support_tickets for select
using (exists (
  select 1 from public.organization_members member
  where member.organization_id = support_tickets.organization_id and member.user_id = auth.uid()
));

create policy "agents can record their own approvals"
on public.action_approvals for insert
with check (
  approved_by = auth.uid()
  and exists (
    select 1 from public.organization_members member
    where member.organization_id = action_approvals.organization_id and member.user_id = auth.uid()
  )
);

create policy "members can view organization approvals"
on public.action_approvals for select
using (exists (
  select 1 from public.organization_members member
  where member.organization_id = action_approvals.organization_id and member.user_id = auth.uid()
));

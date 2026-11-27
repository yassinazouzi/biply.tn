-- Biply multi-tenant queue MVP. Apply with `supabase db push` or `supabase db reset`.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

create type public.member_role as enum ('owner', 'manager', 'staff');
create type public.queue_status as enum ('waiting', 'preparing', 'ready', 'picked_up', 'cancelled');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'cancelled', 'incomplete');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  preferred_language text not null default 'fr' check (preferred_language in ('fr', 'ar', 'en')),
  is_platform_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (char_length(slug) between 3 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'staff',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index organization_members_user_idx on public.organization_members(user_id);

create table public.establishments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  industry text not null default 'restaurant' check (industry in ('restaurant', 'fast_food', 'cafe', 'car_wash', 'garage', 'other')),
  timezone text not null default 'Africa/Tunis',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, id)
);
create index establishments_organization_idx on public.establishments(organization_id);

create table public.queue_entries (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  ticket_code text not null check (char_length(ticket_code) between 2 and 24),
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  order_summary text not null check (char_length(order_summary) between 1 and 180),
  amount_tnd numeric(12,3) not null default 0 check (amount_tnd >= 0),
  status public.queue_status not null default 'waiting',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ready_at timestamptz,
  unique (establishment_id, ticket_code)
);
create index queue_entries_establishment_status_idx on public.queue_entries(establishment_id, status, created_at desc);

create table private.ticket_credentials (
  queue_entry_id uuid primary key references public.queue_entries(id) on delete cascade,
  ticket_key_hash text not null unique check (ticket_key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
alter table private.ticket_credentials enable row level security;
revoke all on schema private from public, anon, authenticated;
revoke all on private.ticket_credentials from public, anon, authenticated;

create table public.team_invites (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email text not null,
  role public.member_role not null default 'staff' check (role <> 'owner'),
  invite_token_hash text not null unique check (invite_token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  plan_code text not null default 'demo' check (plan_code in ('demo', 'essential', 'team', 'network')),
  status public.subscription_status not null default 'trialing',
  currency text not null default 'TND' check (currency = 'TND'),
  amount numeric(12,3) not null default 0 check (amount >= 0),
  period_ends_at timestamptz,
  provider text,
  provider_customer_id text,
  provider_subscription_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_events (
  id bigint generated always as identity primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null check (char_length(event_type) between 2 and 80),
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_events_org_created_idx on public.audit_events(organization_id, created_at desc);

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_platform_admin)
$$;

create or replace function public.has_org_role(p_organization_id uuid, p_roles public.member_role[] default array['owner','manager','staff']::public.member_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = p_organization_id and m.user_id = (select auth.uid()) and m.role = any(p_roles)
  ) or public.is_platform_admin()
$$;

create or replace function public.can_access_establishment(p_establishment_id uuid, p_roles public.member_role[] default array['owner','manager','staff']::public.member_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.establishments e
    where e.id = p_establishment_id and public.has_org_role(e.organization_id, p_roles)
  )
$$;

create or replace function public.can_view_profile(p_profile_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_profile_id = (select auth.uid()) or public.is_platform_admin() or exists (
    select 1 from public.organization_members mine
    join public.organization_members teammate using (organization_id)
    where mine.user_id = (select auth.uid()) and teammate.user_id = p_profile_id
  )
$$;

create or replace function public.create_queue_ticket(
  p_establishment_id uuid,
  p_ticket_code text,
  p_ticket_key_hash text,
  p_customer_name text,
  p_order_summary text,
  p_amount_tnd numeric
)
returns table(queue_entry_id uuid, ticket_code text)
language plpgsql security definer set search_path = '' as $$
declare
  new_entry public.queue_entries%rowtype;
begin
  if (select auth.uid()) is null or not public.can_access_establishment(p_establishment_id) then
    raise exception 'Access denied' using errcode = '42501';
  end if;
  if p_ticket_key_hash !~ '^[0-9a-f]{64}$' then raise exception 'Invalid ticket key'; end if;
  insert into public.queue_entries (establishment_id, ticket_code, customer_name, order_summary, amount_tnd, created_by)
  values (p_establishment_id, p_ticket_code, trim(p_customer_name), trim(p_order_summary), p_amount_tnd, (select auth.uid()))
  returning * into new_entry;
  insert into private.ticket_credentials (queue_entry_id, ticket_key_hash)
  values (new_entry.id, p_ticket_key_hash);
  return query select new_entry.id, new_entry.ticket_code;
end;
$$;

create or replace function public.create_workspace_for_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  business_name text;
  org_id uuid;
  base_slug text;
  invite_hash text;
  invited_organization uuid;
  invited_role public.member_role;
begin
  business_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'business_name'), ''), 'Mon établissement');
  base_slug := lower(trim(both '-' from regexp_replace(business_name, '[^a-zA-Z0-9]+', '-', 'g')));
  if char_length(base_slug) < 2 then base_slug := 'biply'; end if;
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  invite_hash := new.raw_user_meta_data ->> 'invite_hash';
  if invite_hash is not null then
    if invite_hash !~ '^[0-9a-f]{64}$' then raise exception 'Invitation invalide'; end if;
    select i.organization_id, i.role into invited_organization, invited_role
    from public.team_invites i
    where i.invite_token_hash = invite_hash and lower(i.email) = lower(new.email)
      and i.accepted_at is null and i.expires_at > now()
    for update;
    if invited_organization is null then raise exception 'Invitation invalide ou expirée'; end if;
    insert into public.organization_members (organization_id, user_id, role) values (invited_organization, new.id, invited_role)
    on conflict (organization_id, user_id) do nothing;
    update public.team_invites set accepted_at = now() where invite_token_hash = invite_hash;
    return new;
  end if;
  insert into public.organizations (name, slug)
  values (left(business_name, 120), left(base_slug, 82) || '-' || left(replace(new.id::text, '-', ''), 8))
  returning id into org_id;
  insert into public.organization_members (organization_id, user_id, role) values (org_id, new.id, 'owner');
  insert into public.establishments (organization_id, name, industry)
  values (org_id, left(business_name, 120), 'restaurant');
  insert into public.subscriptions (organization_id, plan_code, status, amount)
  values (org_id, 'demo', 'trialing', 0);
  return new;
end;
$$;

create trigger on_auth_user_created_biply after insert on auth.users
for each row execute function public.create_workspace_for_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger organizations_touch before update on public.organizations for each row execute function public.touch_updated_at();
create trigger establishments_touch before update on public.establishments for each row execute function public.touch_updated_at();
create trigger queue_entries_touch before update on public.queue_entries for each row execute function public.touch_updated_at();
create trigger subscriptions_touch before update on public.subscriptions for each row execute function public.touch_updated_at();

create or replace function public.set_queue_ready_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'ready' and old.status <> 'ready' then new.ready_at := now(); end if;
  return new;
end;
$$;
create trigger queue_entries_ready_at before update of status on public.queue_entries for each row execute function public.set_queue_ready_at();

create or replace function public.guard_queue_status_transition()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = old.status then return new; end if;
  if (old.status = 'waiting' and new.status in ('preparing','cancelled'))
    or (old.status = 'preparing' and new.status in ('ready','cancelled'))
    or (old.status = 'ready' and new.status in ('picked_up','cancelled')) then
    return new;
  end if;
  raise exception 'Invalid queue status transition' using errcode = '23514';
end;
$$;
create trigger queue_entries_guard_status before update of status on public.queue_entries for each row execute function public.guard_queue_status_transition();

create or replace function public.get_public_ticket_status(p_ticket_code text, p_ticket_key text)
returns table (ticket_code text, status public.queue_status, created_at timestamptz, updated_at timestamptz, ready_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select q.ticket_code, q.status, q.created_at, q.updated_at, q.ready_at
  from public.queue_entries q
  join private.ticket_credentials c on c.queue_entry_id = q.id
  where q.ticket_code = p_ticket_code
    and c.ticket_key_hash = encode(extensions.digest(convert_to(p_ticket_key, 'UTF8'), 'sha256'), 'hex')
  limit 1
$$;

create or replace function public.accept_team_invite(p_invite_token text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  invite_row public.team_invites%rowtype;
  user_email text;
begin
  if (select auth.uid()) is null then return false; end if;
  select lower(u.email) into user_email from auth.users u where u.id = (select auth.uid());
  select i.* into invite_row from public.team_invites i
  where i.invite_token_hash = encode(extensions.digest(convert_to(p_invite_token, 'UTF8'), 'sha256'), 'hex')
    and lower(i.email) = user_email and i.accepted_at is null and i.expires_at > now()
  for update;
  if invite_row.id is null then return false; end if;
  insert into public.organization_members (organization_id, user_id, role)
  values (invite_row.organization_id, (select auth.uid()), invite_row.role)
  on conflict (organization_id, user_id) do nothing;
  update public.team_invites set accepted_at = now() where id = invite_row.id;
  return true;
end;
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.establishments enable row level security;
alter table public.queue_entries enable row level security;
alter table public.team_invites enable row level security;
alter table public.subscriptions enable row level security;
alter table public.audit_events enable row level security;

create policy "members read colleague profiles" on public.profiles for select to authenticated using (public.can_view_profile(id));
create policy "profile self update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "organization members read" on public.organizations for select to authenticated using (public.has_org_role(id));
create policy "organization owners update" on public.organizations for update to authenticated using (public.has_org_role(id, array['owner','manager']::public.member_role[])) with check (public.has_org_role(id, array['owner','manager']::public.member_role[]));
create policy "members list in organization" on public.organization_members for select to authenticated using (public.has_org_role(organization_id));
create policy "establishment members read" on public.establishments for select to authenticated using (public.has_org_role(organization_id));
create policy "managers manage establishments" on public.establishments for all to authenticated using (public.has_org_role(organization_id, array['owner','manager']::public.member_role[])) with check (public.has_org_role(organization_id, array['owner','manager']::public.member_role[]));
create policy "staff read queue" on public.queue_entries for select to authenticated using (public.can_access_establishment(establishment_id));
create policy "staff create queue" on public.queue_entries for insert to authenticated with check (public.can_access_establishment(establishment_id) and created_by = (select auth.uid()));
create policy "staff update queue status" on public.queue_entries for update to authenticated using (public.can_access_establishment(establishment_id)) with check (public.can_access_establishment(establishment_id));
create policy "managers manage team invites" on public.team_invites for all to authenticated using (public.has_org_role(organization_id, array['owner','manager']::public.member_role[])) with check (public.has_org_role(organization_id, array['owner','manager']::public.member_role[]));
create policy "managers create team invites" on public.team_invites for insert to authenticated with check (public.has_org_role(organization_id, array['owner','manager']::public.member_role[]) and created_by = (select auth.uid()));
create policy "members read subscriptions" on public.subscriptions for select to authenticated using (public.has_org_role(organization_id));
create policy "owners update subscriptions" on public.subscriptions for update to authenticated using (public.has_org_role(organization_id, array['owner']::public.member_role[])) with check (public.has_org_role(organization_id, array['owner']::public.member_role[]));
create policy "managers read audit events" on public.audit_events for select to authenticated using (public.has_org_role(organization_id, array['owner','manager']::public.member_role[]));

-- Explicit column grants keep profile privilege flags and ticket secrets out of PostgREST.
revoke all on public.profiles, public.organizations, public.organization_members, public.establishments,
  public.queue_entries, public.team_invites, public.subscriptions, public.audit_events from anon, authenticated;
grant select on public.profiles, public.organizations, public.organization_members, public.establishments to authenticated;
grant select (id, organization_id, email, role, expires_at, accepted_at, created_by, created_at) on public.team_invites to authenticated;
grant insert (organization_id, email, role, invite_token_hash, expires_at, created_by) on public.team_invites to authenticated;
grant update (full_name, preferred_language) on public.profiles to authenticated;
grant update (name) on public.organizations to authenticated;
grant select on public.establishments to authenticated;
grant insert (organization_id, name, industry, timezone) on public.establishments to authenticated;
grant update (name, industry, timezone, is_active) on public.establishments to authenticated;
grant select (id, establishment_id, ticket_code, customer_name, order_summary, amount_tnd, status, created_at, updated_at, ready_at, created_by)
  on public.queue_entries to authenticated;
grant update (status) on public.queue_entries to authenticated;
grant select (organization_id, plan_code, status, currency, amount, period_ends_at, created_at, updated_at) on public.subscriptions to authenticated;
grant select on public.audit_events to authenticated;
grant execute on function public.get_public_ticket_status(text, text) to anon, authenticated;
grant execute on function public.create_queue_ticket(uuid, text, text, text, text, numeric) to authenticated;
grant execute on function public.accept_team_invite(text) to authenticated;
revoke all on function public.create_workspace_for_new_user() from public, anon, authenticated;
revoke all on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;
revoke all on function public.has_org_role(uuid, public.member_role[]) from public, anon;
grant execute on function public.has_org_role(uuid, public.member_role[]) to authenticated;
revoke all on function public.can_access_establishment(uuid, public.member_role[]) from public, anon;
grant execute on function public.can_access_establishment(uuid, public.member_role[]) to authenticated;
revoke all on function public.can_view_profile(uuid) from public, anon;
grant execute on function public.can_view_profile(uuid) to authenticated;
revoke all on function public.create_queue_ticket(uuid, text, text, text, text, numeric) from public, anon;
grant execute on function public.create_queue_ticket(uuid, text, text, text, text, numeric) to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.queue_entries;
exception when duplicate_object then null;
end $$;

comment on table public.queue_entries is 'Tenant-scoped queue records; customer credentials are held in the unexposed private schema.';
comment on table private.ticket_credentials is 'Private SHA-256 hashes for one-time customer ticket keys. Never published to PostgREST or Realtime.';

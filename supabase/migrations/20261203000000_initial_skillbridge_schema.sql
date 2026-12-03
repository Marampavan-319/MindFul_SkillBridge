-- SkillBridge initial schema.
-- Apply with the Supabase CLI after reviewing in a disposable local project.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    check (username ~ '^[a-z0-9][a-z0-9_-]{2,39}$'),
  display_name text not null check (char_length(display_name) between 1 and 80),
  bio text check (bio is null or char_length(bio) <= 2000),
  avatar_path text,
  visibility text not null default 'members'
    check (visibility in ('public', 'members', 'private')),
  discoverable boolean not null default true,
  timezone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.skill_categories (id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  active boolean not null default true
);

create table public.offered_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete restrict,
  proficiency text not null check (char_length(proficiency) between 1 and 40),
  description text check (description is null or char_length(description) <= 2000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, skill_id)
);

create table public.learning_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete restrict,
  goal text not null check (char_length(goal) between 1 and 2000),
  proficiency text check (proficiency is null or char_length(proficiency) <= 40),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exchanges (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'requested'
    check (status in (
      'requested', 'accepted', 'rejected', 'cancelled', 'active',
      'completion_requested', 'completed'
    )),
  request_message text check (
    request_message is null or char_length(request_message) <= 2000
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  check (requester_id <> recipient_id)
);

create table public.exchange_skills (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete restrict,
  unique (exchange_id, owner_id, skill_id)
);

create table public.exchange_events (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  event_type text not null check (event_type in ('request_created', 'status_changed')),
  from_status text check (from_status is null or from_status in (
    'requested', 'accepted', 'rejected', 'cancelled', 'active',
    'completion_requested', 'completed'
  )),
  to_status text check (to_status is null or to_status in (
    'requested', 'accepted', 'rejected', 'cancelled', 'active',
    'completion_requested', 'completed'
  )),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (char_length(type) between 1 and 80),
  title text not null check (char_length(title) between 1 and 200),
  body text check (body is null or char_length(body) <= 2000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('member', 'admin', 'support', 'moderator')),
  created_at timestamptz not null default now(),
  granted_by uuid references public.profiles (id) on delete set null,
  primary key (user_id, role)
);

create index skills_category_active_idx
  on public.skills (category_id, active);
create index offered_skills_skill_active_idx
  on public.offered_skills (skill_id, active);
create index offered_skills_user_active_idx
  on public.offered_skills (user_id, active);
create index learning_goals_user_active_idx
  on public.learning_goals (user_id, active);
create index learning_goals_skill_active_idx
  on public.learning_goals (skill_id, active);
create index exchanges_requester_created_idx
  on public.exchanges (requester_id, created_at desc);
create index exchanges_recipient_created_idx
  on public.exchanges (recipient_id, created_at desc);
create unique index exchanges_one_open_pair_idx
  on public.exchanges (
    (least(requester_id, recipient_id)),
    (greatest(requester_id, recipient_id))
  )
  where status in ('requested', 'accepted', 'active', 'completion_requested');
create index exchange_skills_exchange_idx
  on public.exchange_skills (exchange_id);
create index exchange_skills_owner_skill_idx
  on public.exchange_skills (owner_id, skill_id);
create index exchange_events_exchange_created_idx
  on public.exchange_events (exchange_id, created_at);
create index notifications_user_created_idx
  on public.notifications (user_id, created_at desc);
create index notifications_unread_idx
  on public.notifications (user_id, created_at desc)
  where read_at is null;
create index user_roles_role_idx on public.user_roles (role);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger offered_skills_set_updated_at
before update on public.offered_skills
for each row execute function public.set_updated_at();

create trigger learning_goals_set_updated_at
before update on public.learning_goals
for each row execute function public.set_updated_at();

create trigger exchanges_set_updated_at
before update on public.exchanges
for each row execute function public.set_updated_at();

-- Safe auth.users bootstrap only creates a member profile; it never grants a role.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata_name text;
  fallback_name text;
begin
  metadata_name := pg_catalog.left(pg_catalog.btrim(coalesce(
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    ''
  )), 80);

  fallback_name := coalesce(
    nullif(pg_catalog.left(
      pg_catalog.btrim(pg_catalog.split_part(coalesce(new.email, ''), '@', 1)),
      80
    ), ''),
    'SkillBridge member'
  );

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    'member-' || pg_catalog.replace(new.id::text, '-', ''),
    coalesce(nullif(metadata_name, ''), fallback_name)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created_skillbridge_profile
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.offered_skills enable row level security;
alter table public.learning_goals enable row level security;
alter table public.exchanges enable row level security;
alter table public.exchange_skills enable row level security;
alter table public.exchange_events enable row level security;
alter table public.notifications enable row level security;
alter table public.user_roles enable row level security;

-- Profile rows are visible only to their owner or through explicitly discoverable visibility.
create policy profiles_select_visible
on public.profiles for select to anon, authenticated
using (
  id = (select auth.uid())
  or (
    discoverable
    and (
      visibility = 'public'
      or (visibility = 'members' and (select auth.uid()) is not null)
    )
  )
);

create policy profiles_update_owner
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy skill_categories_select_all
on public.skill_categories for select to anon, authenticated
using (true);

create policy skills_select_active
on public.skills for select to anon, authenticated
using (active);

create policy offered_skills_select_owner_or_discoverable
on public.offered_skills for select to anon, authenticated
using (
  user_id = (select auth.uid())
  or (
    active
    and exists (
      select 1
      from public.skills s
      where s.id = offered_skills.skill_id
        and s.active
    )
    and exists (
      select 1
      from public.profiles p
      where p.id = offered_skills.user_id
        and p.discoverable
        and (
          p.visibility = 'public'
          or (p.visibility = 'members' and (select auth.uid()) is not null)
        )
    )
  )
);

create policy offered_skills_insert_owner
on public.offered_skills for insert to authenticated
with check (user_id = (select auth.uid()));

create policy offered_skills_update_owner
on public.offered_skills for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy offered_skills_delete_owner
on public.offered_skills for delete to authenticated
using (user_id = (select auth.uid()));

create policy learning_goals_select_owner
on public.learning_goals for select to authenticated
using (user_id = (select auth.uid()));

create policy learning_goals_insert_owner
on public.learning_goals for insert to authenticated
with check (user_id = (select auth.uid()));

create policy learning_goals_update_owner
on public.learning_goals for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy learning_goals_delete_owner
on public.learning_goals for delete to authenticated
using (user_id = (select auth.uid()));

create policy exchanges_select_participant
on public.exchanges for select to authenticated
using (
  requester_id = (select auth.uid())
  or recipient_id = (select auth.uid())
);

create policy exchange_skills_select_participant
on public.exchange_skills for select to authenticated
using (
  exists (
    select 1
    from public.exchanges e
    where e.id = exchange_skills.exchange_id
      and (
        e.requester_id = (select auth.uid())
        or e.recipient_id = (select auth.uid())
      )
  )
);

create policy exchange_events_select_participant
on public.exchange_events for select to authenticated
using (
  exists (
    select 1
    from public.exchanges e
    where e.id = exchange_events.exchange_id
      and (
        e.requester_id = (select auth.uid())
        or e.recipient_id = (select auth.uid())
      )
  )
);

create policy notifications_select_recipient
on public.notifications for select to authenticated
using (user_id = (select auth.uid()));

create policy notifications_update_read_at
on public.notifications for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy user_roles_select_self
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

-- Keep table access explicit. Service-role access is trusted server-side only.
grant usage on schema public to anon, authenticated, service_role;
revoke all on public.profiles, public.skill_categories, public.skills,
  public.offered_skills, public.learning_goals, public.exchanges,
  public.exchange_skills, public.exchange_events, public.notifications,
  public.user_roles
from public, anon, authenticated;

grant select on public.profiles, public.skill_categories, public.skills,
  public.offered_skills, public.exchanges, public.exchange_skills,
  public.exchange_events, public.notifications to anon, authenticated;
grant update (username, display_name, bio, avatar_path, visibility, discoverable, timezone)
  on public.profiles to authenticated;
grant select, delete on public.offered_skills, public.learning_goals to authenticated;
grant insert (user_id, skill_id, proficiency, description, active)
  on public.offered_skills to authenticated;
grant update (skill_id, proficiency, description, active)
  on public.offered_skills to authenticated;
grant insert (user_id, skill_id, goal, proficiency, active)
  on public.learning_goals to authenticated;
grant update (skill_id, goal, proficiency, active)
  on public.learning_goals to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant select on public.user_roles to authenticated;
grant all on public.profiles, public.skill_categories, public.skills,
  public.offered_skills, public.learning_goals, public.exchanges,
  public.exchange_skills, public.exchange_events, public.notifications,
  public.user_roles to service_role;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Narrow directory projection avoids exposing profile rows that are not discoverable.
create view public.discoverable_profiles
with (security_invoker = true)
as
select id, username, display_name, bio, avatar_path, timezone
from public.profiles
where discoverable
  and (
    visibility = 'public'
    or (visibility = 'members' and (select auth.uid()) is not null)
  );
grant select on public.discoverable_profiles to anon, authenticated;

-- There are deliberately no client-side exchange state-update policies. State
-- transitions require a future narrowly scoped RPC after transition rules are agreed.
create function public.create_exchange_request(
  p_recipient_id uuid,
  p_request_message text,
  p_requested_skill_ids uuid[],
  p_offered_skill_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  new_exchange_id uuid;
  eligible_count bigint;
begin
  if caller_id is null then
    raise exception using errcode = '28000', message = 'Authentication required';
  end if;
  if p_recipient_id is null or p_recipient_id = caller_id then
    raise exception using errcode = '22023', message = 'Recipient must be another user';
  end if;
  if p_request_message is not null and pg_catalog.char_length(p_request_message) > 2000 then
    raise exception using errcode = '22023', message = 'Request message is too long';
  end if;
  if p_requested_skill_ids is null
     or pg_catalog.cardinality(p_requested_skill_ids) = 0
     or array_position(p_requested_skill_ids, null) is not null
     or pg_catalog.cardinality(p_requested_skill_ids) <>
        (select count(distinct skill_id) from pg_catalog.unnest(p_requested_skill_ids) as u(skill_id)) then
    raise exception using errcode = '22023', message = 'Requested skills must be a non-empty unique list';
  end if;
  if p_offered_skill_ids is null
     or pg_catalog.cardinality(p_offered_skill_ids) = 0
     or array_position(p_offered_skill_ids, null) is not null
     or pg_catalog.cardinality(p_offered_skill_ids) <>
        (select count(distinct skill_id) from pg_catalog.unnest(p_offered_skill_ids) as u(skill_id)) then
    raise exception using errcode = '22023', message = 'Offered skills must be a non-empty unique list';
  end if;

  -- Lock profile visibility and skill offers so they cannot be withdrawn between
  -- validation and creation. Pair lock serializes concurrent request attempts.
  perform 1
  from public.profiles p
  where p.id = p_recipient_id
    and p.discoverable
    and p.visibility in ('public', 'members')
  for share;
  if not found then
    raise exception using errcode = '22023', message = 'Recipient is not discoverable';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(least(caller_id::text, p_recipient_id::text)),
    pg_catalog.hashtext(greatest(caller_id::text, p_recipient_id::text))
  );

  if exists (
    select 1 from public.exchanges e
    where (
        (e.requester_id = caller_id and e.recipient_id = p_recipient_id)
        or (e.requester_id = p_recipient_id and e.recipient_id = caller_id)
      )
      and e.status in ('requested', 'accepted', 'active', 'completion_requested')
  ) then
    raise exception using errcode = '23505', message = 'An open exchange request already exists';
  end if;

  perform 1
  from public.skills s
  where s.id = any (p_requested_skill_ids)
    and s.active
  for share;
  perform 1
  from public.offered_skills os
  where os.user_id = p_recipient_id
    and os.active
    and os.skill_id = any (p_requested_skill_ids)
    and exists (
      select 1 from public.skills s
      where s.id = os.skill_id and s.active
    )
  for share;
  select count(*) into eligible_count
  from public.offered_skills os
  where os.user_id = p_recipient_id
    and os.active
    and os.skill_id = any (p_requested_skill_ids)
    and exists (
      select 1 from public.skills s
      where s.id = os.skill_id and s.active
    );
  if eligible_count <> pg_catalog.cardinality(p_requested_skill_ids) then
    raise exception using errcode = '22023', message = 'Requested skills are not actively offered by recipient';
  end if;

  perform 1
  from public.skills s
  where s.id = any (p_offered_skill_ids)
    and s.active
  for share;
  perform 1
  from public.offered_skills os
  where os.user_id = caller_id
    and os.active
    and os.skill_id = any (p_offered_skill_ids)
    and exists (
      select 1 from public.skills s
      where s.id = os.skill_id and s.active
    )
  for share;
  select count(*) into eligible_count
  from public.offered_skills os
  where os.user_id = caller_id
    and os.active
    and os.skill_id = any (p_offered_skill_ids)
    and exists (
      select 1 from public.skills s
      where s.id = os.skill_id and s.active
    );
  if eligible_count <> pg_catalog.cardinality(p_offered_skill_ids) then
    raise exception using errcode = '22023', message = 'Offered skills are not actively offered by caller';
  end if;

  insert into public.exchanges (requester_id, recipient_id, status, request_message)
  values (caller_id, p_recipient_id, 'requested', p_request_message)
  returning id into new_exchange_id;

  insert into public.exchange_skills (exchange_id, owner_id, skill_id)
  select new_exchange_id, p_recipient_id, requested.skill_id
  from pg_catalog.unnest(p_requested_skill_ids) as requested(skill_id);

  insert into public.exchange_skills (exchange_id, owner_id, skill_id)
  select new_exchange_id, caller_id, offered.skill_id
  from pg_catalog.unnest(p_offered_skill_ids) as offered(skill_id);

  insert into public.exchange_events (exchange_id, actor_id, event_type, from_status, to_status)
  values (new_exchange_id, caller_id, 'request_created', null, 'requested');

  insert into public.notifications (user_id, type, title, body)
  values (
    p_recipient_id,
    'exchange_request',
    'New skill exchange request',
    'You received a new SkillBridge exchange request.'
  );

  return new_exchange_id;
end;
$$;

revoke all on function public.create_exchange_request(uuid, text, uuid[], uuid[])
  from public, anon;
grant execute on function public.create_exchange_request(uuid, text, uuid[], uuid[])
  to authenticated;

comment on table public.user_roles is
  'Role assignments are trusted server-side only; clients may read their own role rows but cannot mutate roles.';
comment on view public.discoverable_profiles is
  'Safe directory projection; use this view rather than selecting profile fields for discovery.';
comment on function public.create_exchange_request(uuid, text, uuid[], uuid[]) is
  'Atomically creates an exchange request only for a discoverable recipient and currently active offered skills owned by the parties.';

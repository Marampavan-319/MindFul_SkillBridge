-- Starter catalog, admin-only catalog writes, and fixed exchange-request actions.
-- No users or roles are seeded or granted here.

insert into public.skill_categories (name, slug)
values
  ('Technology', 'technology'),
  ('Creative Arts', 'creative-arts'),
  ('Languages', 'languages'),
  ('Business', 'business'),
  ('Wellness', 'wellness'),
  ('Practical Skills', 'practical-skills')
on conflict (slug) do nothing;

insert into public.skills (category_id, name, slug)
select categories.id, skills.name, skills.slug
from (
  values
    ('technology', 'Programming', 'programming'),
    ('technology', 'Web Development', 'web-development'),
    ('technology', 'Data Analysis', 'data-analysis'),
    ('creative-arts', 'Graphic Design', 'graphic-design'),
    ('creative-arts', 'Photography', 'photography'),
    ('creative-arts', 'Creative Writing', 'creative-writing'),
    ('languages', 'English Conversation', 'english-conversation'),
    ('languages', 'Spanish', 'spanish'),
    ('languages', 'French', 'french'),
    ('business', 'Project Management', 'project-management'),
    ('business', 'Public Speaking', 'public-speaking'),
    ('business', 'Entrepreneurship', 'entrepreneurship'),
    ('wellness', 'Yoga', 'yoga'),
    ('wellness', 'Meditation', 'meditation'),
    ('practical-skills', 'Cooking', 'cooking'),
    ('practical-skills', 'Gardening', 'gardening'),
    ('practical-skills', 'Financial Literacy', 'financial-literacy')
) as skills(category_slug, name, slug)
join public.skill_categories categories
  on categories.slug = skills.category_slug
on conflict (slug) do nothing;

-- Catalog reads remain public/active-only as defined by the initial migration.
-- These write policies allow only an already trusted admin role; user_roles has
-- no client write grant or policy, so this does not permit self-promotion.
create policy skill_categories_admin_insert
on public.skill_categories for insert to authenticated
with check (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

create policy skill_categories_admin_update
on public.skill_categories for update to authenticated
using (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
)
with check (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

create policy skill_categories_admin_delete
on public.skill_categories for delete to authenticated
using (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

create policy skills_admin_insert
on public.skills for insert to authenticated
with check (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

-- Active catalog rows are visible to everyone; admins can also inspect and
-- reactivate/deactivate inactive catalog entries.
create policy skills_admin_select
on public.skills for select to authenticated
using (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

create policy skills_admin_update
on public.skills for update to authenticated
using (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
)
with check (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

create policy skills_admin_delete
on public.skills for delete to authenticated
using (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  )
);

grant insert, update, delete
  on public.skill_categories, public.skills to authenticated;

-- These actions intentionally support only requested -> accepted/rejected/cancelled.
-- Actor and current-state conditions are part of each UPDATE predicate so concurrent
-- actions cannot both succeed. Each call updates state and writes history/notification
-- as one transaction; clients have no direct exchange UPDATE/INSERT grant.
create function public.accept_exchange_request(p_exchange_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  requester uuid;
begin
  if caller_id is null then
    raise exception using errcode = '28000', message = 'Authentication required';
  end if;
  if p_exchange_id is null then
    raise exception using errcode = '22023', message = 'Exchange id is required';
  end if;

  update public.exchanges
  set status = 'accepted'
  where id = p_exchange_id
    and recipient_id = caller_id
    and status = 'requested'
  returning requester_id into requester;

  if not found then
    raise exception using errcode = 'P0001',
      message = 'Exchange request is unavailable or cannot be accepted by this user';
  end if;

  insert into public.exchange_events (
    exchange_id, actor_id, event_type, from_status, to_status
  )
  values (p_exchange_id, caller_id, 'status_changed', 'requested', 'accepted');

  insert into public.notifications (user_id, type, title, body)
  values (
    requester,
    'exchange_accepted',
    'Exchange request accepted',
    'Your SkillBridge exchange request was accepted.'
  );

  return p_exchange_id;
end;
$$;

create function public.reject_exchange_request(p_exchange_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  requester uuid;
begin
  if caller_id is null then
    raise exception using errcode = '28000', message = 'Authentication required';
  end if;
  if p_exchange_id is null then
    raise exception using errcode = '22023', message = 'Exchange id is required';
  end if;

  update public.exchanges
  set status = 'rejected'
  where id = p_exchange_id
    and recipient_id = caller_id
    and status = 'requested'
  returning requester_id into requester;

  if not found then
    raise exception using errcode = 'P0001',
      message = 'Exchange request is unavailable or cannot be rejected by this user';
  end if;

  insert into public.exchange_events (
    exchange_id, actor_id, event_type, from_status, to_status
  )
  values (p_exchange_id, caller_id, 'status_changed', 'requested', 'rejected');

  insert into public.notifications (user_id, type, title, body)
  values (
    requester,
    'exchange_rejected',
    'Exchange request declined',
    'Your SkillBridge exchange request was declined.'
  );

  return p_exchange_id;
end;
$$;

create function public.cancel_exchange_request(p_exchange_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  recipient uuid;
begin
  if caller_id is null then
    raise exception using errcode = '28000', message = 'Authentication required';
  end if;
  if p_exchange_id is null then
    raise exception using errcode = '22023', message = 'Exchange id is required';
  end if;

  update public.exchanges
  set status = 'cancelled'
  where id = p_exchange_id
    and requester_id = caller_id
    and status = 'requested'
  returning recipient_id into recipient;

  if not found then
    raise exception using errcode = 'P0001',
      message = 'Exchange request is unavailable or cannot be cancelled by this user';
  end if;

  insert into public.exchange_events (
    exchange_id, actor_id, event_type, from_status, to_status
  )
  values (p_exchange_id, caller_id, 'status_changed', 'requested', 'cancelled');

  insert into public.notifications (user_id, type, title, body)
  values (
    recipient,
    'exchange_cancelled',
    'Exchange request cancelled',
    'A SkillBridge exchange request was cancelled by its requester.'
  );

  return p_exchange_id;
end;
$$;

revoke all on function public.accept_exchange_request(uuid)
  from public, anon, authenticated;
revoke all on function public.reject_exchange_request(uuid)
  from public, anon, authenticated;
revoke all on function public.cancel_exchange_request(uuid)
  from public, anon, authenticated;

grant execute on function public.accept_exchange_request(uuid) to authenticated;
grant execute on function public.reject_exchange_request(uuid) to authenticated;
grant execute on function public.cancel_exchange_request(uuid) to authenticated;

comment on function public.accept_exchange_request(uuid) is
  'Recipient-only transition requested -> accepted, with event and requester notification.';
comment on function public.reject_exchange_request(uuid) is
  'Recipient-only transition requested -> rejected, with event and requester notification.';
comment on function public.cancel_exchange_request(uuid) is
  'Requester-only transition requested -> cancelled, with event and recipient notification.';

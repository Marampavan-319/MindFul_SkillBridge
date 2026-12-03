# Supabase database

The initial schema is in `migrations/20261203000000_initial_skillbridge_schema.sql`.
Catalog seeds/admin policies and the three inbox actions are added by
`migrations/20261203000100_catalog_admin_and_exchange_actions.sql`.
It has not been applied to a hosted Supabase project. Review and apply locally with
the Supabase CLI (`supabase start`, then `supabase db reset`) before proposing a
remote deployment.

## Security and application contract

- Every exposed table has RLS enabled. Catalog reads are public; profile directory
  reads are visibility- and `discoverable`-gated. Use
  `public.discoverable_profiles` for the limited directory projection.
- Profile updates, offered skills, and learning goals are restricted to the owner.
  Profiles are created by the signup trigger and removed with the auth account;
  clients cannot independently create or delete profile rows. Learning goals are
  never discoverable.
- Exchange rows, skills, and events are readable only by the two participants.
  Clients cannot write exchange state or event history.
- Notifications are recipient-readable; authenticated clients may change only
  `read_at`. User roles are self-readable and are not client-writable. Assign roles
  only from a trusted server/admin workflow.
- `create_exchange_request(recipient_id, message, requested_skill_ids,
  offered_skill_ids)` derives the requester from `auth.uid()`, checks the recipient
  and active offers, serializes duplicate requests, and creates the exchange,
  selections, initial event, and notification in one transaction. Both skill lists
  must be non-empty: requested skills must be actively offered by the recipient;
  offered skills must be actively offered by the requester.
- The starter catalog is seeded idempotently. Authenticated catalog writes require
  an existing `user_roles.role = 'admin'` assignment. Role rows are not client
  writable and this migration creates no administrators. Catalog reads are public
  for categories and active skills; admins can also read inactive skills.
- `accept_exchange_request(id)` and `reject_exchange_request(id)` are recipient-only;
  `cancel_exchange_request(id)` is requester-only. Each permits only a `requested`
  exchange, atomically writes its status, event, and notification, and exposes no
  generic status-update operation.
- The auth-user trigger creates a normal profile only. It never grants a role.
- `avatar_path` stores a storage path, not a public URL. No Storage bucket or policy
  is configured until avatar visibility and access requirements are specified.
- The schema intentionally has no generic client exchange-status update operation.
  The three inbox RPCs above are the only client status transitions currently
  exposed; later transitions require their own narrowly scoped, reviewed RPCs.

## Local verification and manual RLS test matrix

There is no SQL test runner configured in this workspace. After starting a local
Supabase stack and applying migrations, use two ordinary test accounts (A and B),
one private account (C), and the SQL editor/API authenticated as each user. Never
use a service-role key to validate client RLS; it bypasses RLS.

1. Sign up a user; confirm a profile is created with a non-empty fallback display
   name and a `member-...` username, and that no `user_roles` row is created.
2. As A, read and update A's profile and create/update/delete A's offered skills
   and learning goals. Verify A cannot change profile `id`, insert/delete profile
   rows directly, mutate B's records, or read B's learning goals.
3. As anon, verify active catalog rows are readable, inactive skills are hidden,
   public + discoverable profiles/offers are visible, and private, non-discoverable,
   and members-only profiles/offers are not. As authenticated A, members-only
   discoverable records become visible; private and non-discoverable records stay
   hidden. Confirm the directory view returns only its documented projection.
4. As A, invoke `create_exchange_request` for discoverable B using skills actively
   offered by the appropriate owners. Verify one exchange, two sets of
   `exchange_skills`, one `request_created` event, and one notification for B.
   As B, verify the exchange and event are readable; as C, verify they are not.
5. Verify the RPC rejects self-recipient, hidden/nonexistent recipient, empty or
   duplicate skill lists, skills not actively offered by the required owner,
   oversized messages, and a second open request for the same pair. Confirm a
   rejected call leaves no partial rows behind.
6. As B, update only a notification's `read_at`; verify changing its recipient,
   title, or body is denied. Confirm A and C cannot read it.
7. As A, verify own role rows are readable but insert/update/delete role attempts
   are denied. Use only a trusted local administrator context to test role grants.
8. Without an admin role, verify authenticated catalog insert/update/delete is
   denied. In a trusted local administrator context, verify all three operations
   work for categories and skills. Confirm no client can create or modify a role.
9. For a `requested` exchange, verify only B (recipient) can accept or reject and
   only A (requester) can cancel. Confirm each success writes exactly one expected
   status event and notification to the other participant. Verify wrong actors,
   terminal/wrong statuses, missing ids, and anon calls fail without partial writes;
   simultaneous decisions allow at most one transition to succeed.
10. Verify authenticated clients cannot directly insert/update/delete exchanges,
    exchange skills, or events, or call any request/action RPC as anon.

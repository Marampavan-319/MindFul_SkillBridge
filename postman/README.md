# SkillBridge Supabase REST examples

Import `SkillBridge-Supabase.postman_collection.json` and
`SkillBridge-Supabase.postman_environment.json` into Postman, select the
environment, and provide the project URL, anon/publishable key, and a
disposable authenticated test account. The collection uses the public
`apikey` value and the access token obtained from **Sign in with password**.
It contains no service-role key or saved credentials.

All parameters and request values that vary by project/account are environment
variables. Supply UUIDs that exist in the target database. For
`requestedSkillIds` and `offeredSkillIds`, supply JSON arrays of skill UUIDs,
not quoted scalar strings. The create-exchange RPC requires nonempty skill
lists for which the recipient and current user each have active offers.

## Requests and expected HTTP statuses

- Catalog and discoverable-profile reads: `200`.
- Offered-skill and learning-goal create: `201`; read: `200`; update: `200`;
  delete: `204`. Deletes are destructive; use only the signed-in user's
  disposable rows.
- `create_exchange_request`: `200` for a valid, authorized request (the
  migration returns a UUID). Transition RPCs: `200` or `204`, depending on the
  forward migration's return contract. The create request uses the migration's exact named
  arguments: `p_recipient_id`, `p_request_message`, `p_requested_skill_ids`,
  and `p_offered_skill_ids`.
- Exchange and notification reads: `200`; marking a notification read with
  `Prefer: return=minimal`: `204`.
- The catalog-write authorization probe expects `401` or `403` with a
  confirmed non-admin token. The initial schema grants catalog reads only;
  review any later admin-policy migration before using this check.

Each accept/reject/cancel RPC changes an exchange's state. Use a separate,
valid exchange in the requested state for each transition request; do not run
multiple transitions against one exchange. These RPCs are part of the planned
forward migration and will return an API error until that migration is applied.

The collection has status assertions and captures IDs/tokens only when actual
responses provide them. It contains no example response payloads and makes no
calls when imported; send requests manually against an authorized test project.

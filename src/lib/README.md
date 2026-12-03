# Frontend Supabase integration

## Configuration

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus either
`VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY`. Use only the
browser-safe public key; never put a service-role key in a Vite variable.

The client is unavailable when configuration is absent or invalid. Public pages
can still render, while authenticated services return an explicit configuration
error instead of fabricated data.

## Application providers and authentication

`src/app/App.tsx` mounts `QueryProvider` and `AuthProvider`. The auth provider
restores the Supabase session and handles the standard email confirmation and
password recovery callback. `useAuth()` exposes the session, user, loading and
safe error states, sign-in/up/out, password reset/update, and `isAdmin`.

Admin status is read from the current user's `user_roles` rows. It is not
derived from signup input or user-editable metadata. The database RLS policies
remain the authorization boundary; route guards are only navigation behavior.
The admin guard waits for the role lookup to finish and displays lookup errors
instead of treating an unresolved role as a confirmed non-admin result.

## Data services

Feature service functions are in `src/services/`; React Query hooks and key
factories are in `src/hooks/useSkillBridgeQueries.ts`. The current connected
services cover profiles, offered skills, learning goals, discovery, exchanges,
notifications, and dashboard data. They propagate service errors and do not
return mock records as live data.

Exchange creation and request accept/reject/cancel use the narrow transactional
RPCs in the checked-in migrations. Direct exchange-status writes are not
supported. Messaging, session scheduling, reviews, and most admin operations
are not connected yet and are marked in the relevant screens.

## Database types and migrations

`src/types/database.ts` currently mirrors the checked-in schema contract so
development can proceed before a Supabase project is configured. These types
have **not** been generated from a live database. After applying migrations to
a local/authorized Supabase project, regenerate and review them with the
Supabase CLI, for example:

```powershell
supabase gen types typescript --local
```

The migration has not been applied locally or remotely in this workspace.
Review [`supabase/README.md`](../../supabase/README.md) before applying it.

# SkillBridge

SkillBridge is a skill-exchange platform built with React, Vite, TypeScript, and Tailwind CSS. The original Google Stitch exports are preserved in `stitch_skillbridge_skill_exchange_platform/` and remain the visual reference for the application.

## Development

Install dependencies and start the Vite development server:

```powershell
npm.cmd ci
npm.cmd run dev
```

In PowerShell, use `npm.cmd` if the `npm` command is blocked by the local script execution policy.

## Validation

```powershell
npm.cmd run typecheck
npm.cmd run build
```

## Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and either `VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY` from the project API settings. These are browser-safe public credentials; never use a service-role key.
4. Apply the reviewed migrations in `supabase/migrations/` to a local or authorized Supabase project before using database-backed features. See [supabase/README.md](./supabase/README.md).
5. Configure the Supabase Auth site URL and redirect allowlist for the local app (usually `http://localhost:5173`).

The workspace currently has no Supabase project credentials. Hosted authentication and database operations therefore cannot be tested until a project is configured and migrations are applied.

## Current implementation status

The app has a Stitch-inspired responsive page set and React Router routes for public, member, and admin areas. Authentication, profile/skill CRUD, discovery, exchange request actions, and notifications use the Supabase service layer where connected. Pages whose backend workflows are not implemented yet show explicit preview or not-connected states rather than reporting fake success.

The initial schema and follow-up catalog/exchange-action migrations are checked in, but have **not** been applied to a Supabase instance. Supabase Storage, sessions, messaging, reviews, community administration, and most admin operations remain future work. The original Stitch exports are preserved as references.

Postman collection and placeholder environment are in `postman/`. Import them into Postman and provide your own Supabase URL, public key, and test account credentials before sending requests. Requests have not been executed against a live project.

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

## Current status

The current milestone is the Phase 1 application foundation: Vite, React Router, TypeScript, Tailwind CSS, a responsive starter page, and a not-found route. Product screens, authentication, Supabase integration, and feature workflows have not been implemented yet. Supabase configuration is not needed to run this phase.

# Shule learning without boundaries

A full-stack starter implementation for Shule, designed around the product requirements:
- CBC and 8-4-4 / KCSE pathways
- Primary and secondary learners
- Student learning dashboard, lesson library, quizzes and progress
- Interactive virtual science lab (2D MVP experiment)
- AI tutor API boundary (provider key stays server-side)
- Teacher and administrator starter workspaces
- Offline-first web shell and local progress queue
- Supabase authentication, PostgreSQL schema and row-level security
- Expo mobile application shell

## Important status

This repository is a working **development foundation and MVP slice**, not a production-ready launch. The chemistry simulation is a simplified educational model and needs science-teacher review before classroom use. Curriculum mapping, safeguarding, privacy review, content licensing, full offline synchronization, 3D experiments, production AI evaluation, and native app feature parity remain release work.

## Stack

- Web: Next.js App Router, React, TypeScript
- Mobile: Expo + React Native + TypeScript
- Backend: Supabase (Auth, Postgres, Storage, Edge Functions when deployed)
- Styling: plain CSS in web starter; easy to replace with Tailwind
- Offline: PWA service worker + IndexedDB/local queue starter
- Labs: interactive 2D HTML/SVG now; Three.js / React Three Fiber extension point for 3D

## Quick start — web

Requirements: Node.js 20+, npm, a Supabase project.

1. Copy `.env.example` to `apps/web/.env.local`.
2. Add your Supabase project URL and publishable key.
3. In Supabase SQL Editor, run `supabase/migrations/0001_initial_schema.sql`.
4. Install and start:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The web app renders demo content without Supabase credentials. Authentication and database-backed features activate after configuration.

## Mobile

```bash
cd apps/mobile
npm install
npx expo start
```

Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `apps/mobile/.env` to connect it to the same Supabase project. The mobile app is an initial shell; it is not yet feature-equivalent to web.

## AI tutor

The `/api/tutor` route is a secure server-side integration point. Set `AI_PROVIDER_URL` and `AI_PROVIDER_API_KEY` in the web environment for a compatible chat-completions endpoint. Never place the provider secret in a `NEXT_PUBLIC_` variable. Without configuration, the endpoint returns a clear setup response rather than pretending AI is connected.

## Demo accounts

Create accounts using the sign-up form. The initial schema gives new users the `student` role by default. Assign teacher/admin roles manually in Supabase only after verifying the person and permissions.

## Build order

1. Configure Supabase and test signup/login.
2. Add reviewed curriculum content and grade mapping.
3. Validate quizzes and lab models with educators.
4. Add robust offline downloads and conflict-safe sync.
5. Add AI grounding against approved content and child-safety evaluation.
6. Expand 2D/3D labs and mobile workflows.
7. Complete safeguarding, privacy, accessibility, load, backup and security reviews before pilot.

See `docs/BUILD_STATUS.md` and `docs/PRODUCT_MAP.md`.
NB: My team mate didn't register during the registration and her name is Fardose Daud and we came together to build Shule through lived experiences.

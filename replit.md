# Workspace

## Overview

CampusPulse — a college events hub built as a pnpm monorepo using TypeScript. Students can browse, filter, and register for campus events. Admins can create, edit, and delete events.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/campuspulse)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Features

- Browse all upcoming campus events
- Filter events by department
- Search events
- Student registration modal (Name, Roll No, Department, Email)
- Admin panel at `/admin` (password: `admin123`) to create/edit/delete events
- Registration count per event

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── campuspulse/        # React + Vite frontend (serves at /)
│   └── api-server/         # Express API server (serves at /api)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

- **events** table: id, title, description, department, date, time, venue, registration_link, created_at
- **registrations** table: id, name, roll_no, department, email, event_id (FK → events), created_at

## API Endpoints

- `GET /api/events` — list events (optional ?department= filter)
- `POST /api/events` — create event (admin)
- `GET /api/events/:id` — get single event
- `PUT /api/events/:id` — update event (admin)
- `DELETE /api/events/:id` — delete event (admin)
- `GET /api/events/:id/registrations` — list registrations
- `POST /api/events/:id/registrations` — register for event
- `GET /api/departments` — list unique departments

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

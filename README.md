# Cashier App

End-of-Day Cash Report: a Next.js app for recording per-counter cash reports,
keeping them in the browser until they're uploaded, and storing them in **Supabase**
(Postgres).

## Tech stack

| Concern       | Tool                                                                   |
| ------------- | ---------------------------------------------------------------------- |
| Framework     | **Next.js 16** (App Router, static export) + **React 19**              |
| Language      | **TypeScript** (strict)                                                |
| Styling       | **Tailwind CSS v4** + **shadcn/ui** (Radix primitives, `lucide-react`) |
| Forms         | **react-hook-form** + **zod** schema validation                        |
| Backend       | **Supabase** (`@supabase/supabase-js`, publishable key, RLS)           |
| Server state  | **TanStack Query** (cashier names, upload mutation)                    |
| Client state  | **zustand** with `persist` (unsynced submissions in localStorage)      |
| Notifications | **sonner** toasts                                                      |
| Quality       | **ESLint** (next config) + **Prettier** (Tailwind class sorting)       |
| Tests         | **Vitest** + **Testing Library** (jsdom)                               |
| Git hooks     | **Husky** + **lint-staged** (lint and format staged files)             |

## Scripts

```bash
npm install          # install dependencies (also installs the Husky hook)
npm run dev          # dev server at http://localhost:3000
npm run build        # static export to out/
npm start            # serve out/ locally
npm run lint         # ESLint
npm run format       # Prettier (write)
npm run typecheck    # tsc --noEmit
npm test             # Vitest (once); npm run test:watch for watch mode
```

## Project structure

```
src/
  app/                        # Next.js App Router
    layout.tsx                # <html>, font, metadata, <Providers>
    page.tsx                  # the report page (form + summary)
    globals.css               # Tailwind + shadcn theme tokens
    manifest.ts               # PWA manifest (basePath-aware)
    favicon.ico, icon.png, apple-icon.png
  components/
    providers.tsx             # QueryClient, Toaster, store rehydration
    ui/                       # shadcn/ui primitives (generated; edit freely)
  features/
    cash-report/              # everything specific to the cash report
      schema.ts               # zod schema, field config, types
      calculations.ts         # totals, variance, payload builder (pure)
      api.ts                  # Supabase reads/inserts
      hooks.ts                # TanStack Query hooks
      store.ts                # zustand store persisted to localStorage
      components/
        cash-report-form.tsx
        amount-field.tsx
        report-summary.tsx
        upload-progress-dialog.tsx
      *.test.ts(x)            # tests live next to the code they cover
  lib/
    config.ts                 # STORAGE_KEY, COUNTER_COUNT, BASE_PATH
    supabase.ts               # browser Supabase client
    database.types.ts         # table types (regenerate after schema changes)
    utils.ts                  # cn() (used by shadcn)
  test/setup.ts               # Vitest setup (jest-dom matchers)
public/                       # copied as-is (robots.txt, .nojekyll)
supabase/
  config.toml                 # Supabase CLI config
  migrations/                 # database schema, RLS and grants
```

New features go in their own folder under `src/features/`. Shared UI goes in `src/components/`.

## Configuration

- **Supabase:** copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API Keys). Both are public by
  design. Never put the secret key in a `NEXT_PUBLIC_` variable.
- **Theme:** colors (`primary`, `success`, `destructive`, …) are CSS variables in
  `src/app/globals.css`. Add shadcn components with `npx shadcn@latest add <name>`.
- **Stored data:** unsynced reports stay under the localStorage key
  `cashForm_submissions` in the same plain-array format as the old Vite app, so
  entries saved before the migration still appear.

## Database

The schema lives in `supabase/migrations/`. Apply it by pasting the migration into the
Supabase SQL editor, or with the CLI (`supabase link` then `supabase db push`).

- `cashiers`: names offered in the form. Add or rename cashiers in the dashboard's Table
  Editor; set `active = false` to hide one.
- `cash_reports`: one row per uploaded report. `total_inputs` and `difference` are computed
  by the database. `client_id` is unique, so re-uploading the same report is a no-op.

The app has no login and uses the `anon` role. It can read active cashier names and insert
reports, and nothing else: it can't read, edit or delete reports. View and export reports
from the Supabase dashboard.

## Deploying to GitHub Pages

`next.config.ts` sets `output: 'export'` and, for production builds, the
`/cashier-app-2` base path. `npm run build` writes a static site to `out/` (it
includes `.nojekyll`, so Pages serves the `_next/` folder). Publish `out/` to
https://ergtwork-dot.github.io/cashier-app-2/.

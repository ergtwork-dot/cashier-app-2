# Cashier App

End-of-Day Cash Report: a Next.js app for recording per-counter cash reports,
keeping them in the browser until they're uploaded, and syncing them to Google Sheets
through a Google Apps Script Web App.

## Tech stack

| Concern       | Tool                                                                   |
| ------------- | ---------------------------------------------------------------------- |
| Framework     | **Next.js 16** (App Router, static export) + **React 19**              |
| Language      | **TypeScript** (strict)                                                |
| Styling       | **Tailwind CSS v4** + **shadcn/ui** (Radix primitives, `lucide-react`) |
| Forms         | **react-hook-form** + **zod** schema validation                        |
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
      api.ts                  # Apps Script GET/POST
      hooks.ts                # TanStack Query hooks
      store.ts                # zustand store persisted to localStorage
      components/
        cash-report-form.tsx
        amount-field.tsx
        report-summary.tsx
        upload-progress-dialog.tsx
      *.test.ts(x)            # tests live next to the code they cover
  lib/
    config.ts                 # WEB_APP_URL, STORAGE_KEY, COUNTER_COUNT
    utils.ts                  # cn() (used by shadcn)
  test/setup.ts               # Vitest setup (jest-dom matchers)
public/                       # copied as-is (robots.txt, .nojekyll)
```

New features go in their own folder under `src/features/`. Shared UI goes in `src/components/`.

## Configuration

- **Apps Script URL:** `src/lib/config.ts` has the current deployment as its default. To
  override it, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_WEB_APP_URL`.
  The browser calls the URL directly, so it is public either way.
- **Theme:** colors (`primary`, `success`, `destructive`, …) are CSS variables in
  `src/app/globals.css`. Add shadcn components with `npx shadcn@latest add <name>`.
- **Stored data:** unsynced reports stay under the localStorage key
  `cashForm_submissions` in the same plain-array format as the old Vite app, so
  entries saved before the migration still appear.

## Deploying to GitHub Pages

`next.config.ts` sets `output: 'export'` and, for production builds, the
`/cashier-app-2` base path. `npm run build` writes a static site to `out/` (it
includes `.nojekyll`, so Pages serves the `_next/` folder). Publish `out/` to
https://ergtwork-dot.github.io/cashier-app-2/.

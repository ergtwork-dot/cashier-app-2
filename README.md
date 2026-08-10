# Cashier App

End-of-Day Cash Report — a React + Vite app for recording per-counter cash
reports and syncing them to Google Sheets via a Google Apps Script Web App.

## Tech stack

- **Vite** (dev server + build)
- **React 19**
- **Tailwind CSS v4** (via `@tailwindcss/vite`)

## Available scripts

```bash
npm install      # install dependencies
npm run dev      # start the dev server at http://localhost:3000
npm run build    # production build to dist/
npm run preview  # preview the production build locally
```

## Project structure

```
index.html               # Vite entry HTML (root)
vite.config.js           # Vite + React + Tailwind config
src/
  main.jsx               # React entry point
  App.jsx                # top-level state + upload flow
  index.css              # Tailwind import + theme tokens
  lib/
    config.js            # WEB_APP_URL + STORAGE_KEY (shared constants)
  components/
    CashierForm.jsx      # the data-entry form
    ReportSummary.jsx    # variance + unsynced entries
    UploadProgress.jsx   # upload overlay
    Modal.jsx            # dialog
public/                  # static assets (favicon, icons, manifest)
```

## Configuration

The Google Apps Script endpoint and localStorage key live in
[`src/lib/config.js`](src/lib/config.js). Update `WEB_APP_URL` there if the
Apps Script deployment URL changes.

## Theme tokens

Custom colors (`primary`, `danger`) and the `Inter` font are defined in the
`@theme` block of [`src/index.css`](src/index.css) — Tailwind v4 reads design
tokens from CSS rather than `tailwind.config.js`.

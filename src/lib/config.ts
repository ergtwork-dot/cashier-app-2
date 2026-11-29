// Shared app configuration.

const DEFAULT_WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbwhCE27R4leXTAM238pXBuLxr8OF5rR1ZOfledqm9Ih3KlXKv_Ju_gYbgSDIyIeVy8e/exec'

/**
 * Google Apps Script Web App endpoint (GET = cashier names, POST = submissions).
 * Override with NEXT_PUBLIC_WEB_APP_URL in .env.local. It is inlined at build
 * time and is public either way, because the browser calls it directly.
 */
export const WEB_APP_URL = process.env.NEXT_PUBLIC_WEB_APP_URL || DEFAULT_WEB_APP_URL

/** localStorage key for unsynced submissions (unchanged from the Vite app). */
export const STORAGE_KEY = 'cashForm_submissions'

/** Number of counters shown in the counter picker. */
export const COUNTER_COUNT = 10

/** Base path the app is served from (empty in dev, `/cashier-app-2` on Pages). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

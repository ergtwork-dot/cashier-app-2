// Shared app configuration. Supabase settings live in .env.local (see src/lib/supabase.ts).

/** localStorage key for unsynced submissions (unchanged from the Vite app). */
export const STORAGE_KEY = 'cashForm_submissions'

/** Number of counters shown in the counter picker. */
export const COUNTER_COUNT = 10

/** Base path the app is served from (empty in dev, `/cashier-app-2` on Pages). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

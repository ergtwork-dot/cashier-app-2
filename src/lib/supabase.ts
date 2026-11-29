import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import type { Database } from './database.types'

let client: SupabaseClient<Database> | null = null

/**
 * Browser Supabase client, created on first use so a missing config shows up
 * as a readable error in the UI instead of crashing the page on load.
 *
 * Uses the publishable key (safe to ship to browsers). There's no login, so
 * every request runs as the `anon` role and RLS limits it to reading cashier
 * names and inserting reports.
 */
export function getSupabase(): SupabaseClient<Database> {
  if (client) return client

  // Referenced literally so Next.js inlines them at build time.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.',
    )
  }

  client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return client
}

import type { CashReportInsert } from '@/lib/database.types'
import { getSupabase } from '@/lib/supabase'

import { parseAmount } from './calculations'
import type { Submission } from './schema'

/** Active cashier names from the `cashiers` table, A–Z. */
export async function fetchCashierNames(): Promise<string[]> {
  const { data, error } = await getSupabase()
    .from('cashiers')
    .select('name')
    .eq('active', true)
    .order('name')

  if (error) throw new Error(`Failed to load cashier names: ${error.message}`)
  return data.map((row) => row.name.trim()).filter(Boolean)
}

/** Maps a locally saved report to a `cash_reports` row. Totals are computed by the database. */
export function toCashReportRow(submission: Submission): CashReportInsert {
  return {
    client_id: submission.id,
    report_date: submission.date,
    counter: Number(submission.counter),
    cashier_name: submission.cashier.trim(),
    first_deposit: parseAmount(submission.firstDeposit),
    second_deposit: parseAmount(submission.secondDeposit),
    third_deposit: parseAmount(submission.thirdDeposit),
    coins: parseAmount(submission.coins),
    debit: parseAmount(submission.debit),
    visa: parseAmount(submission.visa),
    cheque: parseAmount(submission.cheque),
    gift_cert: parseAmount(submission.giftCert),
    gcash: parseAmount(submission.gcash),
    cod: parseAmount(submission.cod),
    senior: parseAmount(submission.senior),
    zreading: parseAmount(submission.zreading),
    saved_at: submission.timestamp,
  }
}

/** Postgres unique_violation: this client_id was already uploaded. */
const UNIQUE_VIOLATION = '23505'

/**
 * Inserts the batch in one request (all or nothing). If some reports were
 * already uploaded, say a previous attempt succeeded but the response was lost,
 * the batch fails on the unique client_id. It's then retried row by row,
 * treating "already exists" as done, so a retry never creates duplicates.
 *
 * (An upsert with ignoreDuplicates would need SELECT access to cash_reports,
 * which the app deliberately doesn't have.)
 */
export async function uploadSubmissions(submissions: Submission[]): Promise<void> {
  const rows = submissions.map(toCashReportRow)
  const { error } = await getSupabase().from('cash_reports').insert(rows)
  if (!error) return
  if (error.code !== UNIQUE_VIOLATION) throw new Error(error.message)

  for (const row of rows) {
    const { error: rowError } = await getSupabase().from('cash_reports').insert(row)
    if (rowError && rowError.code !== UNIQUE_VIOLATION) throw new Error(rowError.message)
  }
}

import { z } from 'zod'

import { WEB_APP_URL } from '@/lib/config'

import type { Submission } from './schema'

const cashierNamesSchema = z.array(z.coerce.string())
const uploadResponseSchema = z.looseObject({ result: z.string() })

/** GET: cashier names from the 'CASHIER NAME' sheet. */
export async function fetchCashierNames(): Promise<string[]> {
  const response = await fetch(WEB_APP_URL)
  if (!response.ok) {
    throw new Error(`Failed to fetch names: ${response.status} ${response.statusText}`)
  }
  const names = cashierNamesSchema.parse(await response.json())
  return names.map((name) => name.trim()).filter(Boolean)
}

/** POST: appends the given submissions to the sheet. */
export async function uploadSubmissions(submissions: Submission[]): Promise<void> {
  const response = await fetch(WEB_APP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submissions),
  })

  if (!response.ok) {
    throw new Error(`Server responded with status: ${response.status} ${response.statusText}`)
  }

  const parsed = uploadResponseSchema.safeParse(await response.json())
  if (!parsed.success || parsed.data.result !== 'success') {
    throw new Error('Server reported an issue with the data.')
  }
}

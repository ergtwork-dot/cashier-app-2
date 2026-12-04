import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getSupabase } from '@/lib/supabase'

import { fetchCashierNames, toCashReportRow, uploadSubmissions } from './api'
import { buildSubmission } from './calculations'
import { emptyCashReport } from './schema'

vi.mock('@/lib/supabase', () => ({ getSupabase: vi.fn() }))

type QueryResult = { data?: unknown; error: { message: string; code?: string } | null }

/**
 * Minimal stand-in for the supabase-js query builder, recording each call.
 * Each awaited query resolves to the next of `results` (the last one repeats).
 */
function fakeClient(...results: QueryResult[]) {
  const calls: { method: string; args: unknown[] }[] = []
  let query = 0
  const builder: Record<string, unknown> = {}
  for (const method of ['from', 'select', 'eq', 'order', 'insert']) {
    builder[method] = (...args: unknown[]) => {
      calls.push({ method, args })
      return builder
    }
  }
  builder.then = (resolve: (value: unknown) => unknown) =>
    resolve(results[Math.min(query++, results.length - 1)])
  vi.mocked(getSupabase).mockReturnValue(builder as unknown as ReturnType<typeof getSupabase>)
  return calls
}

const duplicate = { message: 'duplicate key value', code: '23505' }

const submission = buildSubmission(
  {
    ...emptyCashReport('2026-11-29'),
    counter: '4',
    cashier: ' Ana ',
    firstDeposit: '1000',
    coins: '20.5',
    senior: '',
    zreading: '1025',
  },
  new Date('2026-11-29T10:00:00.000Z'),
)

describe('toCashReportRow', () => {
  it('maps a saved report to a cash_reports row with numeric amounts', () => {
    expect(toCashReportRow(submission)).toEqual({
      client_id: submission.id,
      report_date: '2026-11-29',
      counter: 4,
      cashier_name: 'Ana',
      first_deposit: 1000,
      second_deposit: 0,
      third_deposit: 0,
      coins: 20.5,
      debit: 0,
      visa: 0,
      cheque: 0,
      gift_cert: 0,
      gcash: 0,
      cod: 0,
      senior: 0,
      zreading: 1025,
      saved_at: '2026-11-29T10:00:00.000Z',
    })
  })
})

describe('fetchCashierNames', () => {
  beforeEach(() => vi.mocked(getSupabase).mockReset())

  it('reads active names in order', async () => {
    const calls = fakeClient({
      data: [{ name: 'Ana ' }, { name: 'Ben' }, { name: ' ' }],
      error: null,
    })

    await expect(fetchCashierNames()).resolves.toEqual(['Ana', 'Ben'])
    expect(calls).toEqual([
      { method: 'from', args: ['cashiers'] },
      { method: 'select', args: ['name'] },
      { method: 'eq', args: ['active', true] },
      { method: 'order', args: ['name'] },
    ])
  })

  it('surfaces errors', async () => {
    fakeClient({ data: null, error: { message: 'permission denied' } })
    await expect(fetchCashierNames()).rejects.toThrow(
      'Failed to load cashier names: permission denied',
    )
  })
})

describe('uploadSubmissions', () => {
  beforeEach(() => vi.mocked(getSupabase).mockReset())

  const other = { ...submission, id: '00000000-0000-4000-8000-000000000002' }

  it('inserts the whole batch in one request', async () => {
    const calls = fakeClient({ error: null })

    await uploadSubmissions([submission, other])
    expect(calls).toEqual([
      { method: 'from', args: ['cash_reports'] },
      { method: 'insert', args: [[toCashReportRow(submission), toCashReportRow(other)]] },
    ])
  })

  it('falls back to row-by-row when some reports were already uploaded', async () => {
    // Batch hits a duplicate; then row 1 is the duplicate, row 2 inserts.
    const calls = fakeClient({ error: duplicate }, { error: duplicate }, { error: null })

    await expect(uploadSubmissions([submission, other])).resolves.toBeUndefined()
    expect(calls.filter((c) => c.method === 'insert').map((c) => c.args[0])).toEqual([
      [toCashReportRow(submission), toCashReportRow(other)],
      toCashReportRow(submission),
      toCashReportRow(other),
    ])
  })

  it('throws other database errors', async () => {
    fakeClient({ error: { message: 'new row violates row-level security policy', code: '42501' } })
    await expect(uploadSubmissions([submission])).rejects.toThrow('row-level security')
  })

  it('throws a non-duplicate error hit during the row-by-row retry', async () => {
    fakeClient({ error: duplicate }, { error: { message: 'network down' } })
    await expect(uploadSubmissions([submission, other])).rejects.toThrow('network down')
  })
})

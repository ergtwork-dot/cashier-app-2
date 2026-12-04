import {
  INPUT_FIELD_NAMES,
  type CashReportValues,
  type InputFieldName,
  type Submission,
} from './schema'

/** Parses an amount string, treating blank or invalid input as 0. */
export function parseAmount(value: string | undefined): number {
  const n = parseFloat(value ?? '')
  return Number.isFinite(n) ? n : 0
}

/** Formats a typed amount to 2 decimals; blank stays blank. */
export function formatAmount(value: string): string {
  const trimmed = value.trim()
  if (trimmed === '') return ''
  const n = Number(trimmed)
  return Number.isFinite(n) ? n.toFixed(2) : trimmed
}

const roundCents = (n: number) => Math.round(n * 100) / 100

/** Total inputs (all payments + senior discount) and variance against the Z-reading. */
export function calculateTotals(
  values: Partial<Pick<CashReportValues, InputFieldName | 'zreading'>>,
) {
  const totalInputs = roundCents(
    INPUT_FIELD_NAMES.reduce((sum, name) => sum + parseAmount(values[name]), 0),
  )
  const difference = roundCents(parseAmount(values.zreading) - totalInputs)
  return { totalInputs, difference }
}

/** Turns validated form values into the payload stored locally and uploaded. */
export function buildSubmission(values: CashReportValues, now: Date = new Date()): Submission {
  const normalized: CashReportValues = { ...values, cashier: values.cashier.trim() }
  for (const name of [...INPUT_FIELD_NAMES, 'zreading'] as const) {
    normalized[name] = formatAmount(values[name])
  }

  const { totalInputs, difference } = calculateTotals(normalized)
  return {
    id: crypto.randomUUID(),
    ...normalized,
    totalInputs: totalInputs.toFixed(2),
    difference: difference.toFixed(2),
    timestamp: now.toISOString(),
  }
}

export type VarianceStatus = 'balanced' | 'over' | 'short'

/** Combined variance across all unsynced submissions (Z-reading minus inputs). */
export function summarizeSubmissions(submissions: Submission[]) {
  const totalInputs = submissions.reduce((sum, s) => sum + parseAmount(s.totalInputs), 0)
  const zreadingTotal = submissions.reduce((sum, s) => sum + parseAmount(s.zreading), 0)
  return {
    totalInputs: roundCents(totalInputs),
    zreadingTotal: roundCents(zreadingTotal),
    difference: roundCents(zreadingTotal - totalInputs),
  }
}

export function getVarianceStatus(difference: number): VarianceStatus {
  if (Math.abs(difference) < 0.01) return 'balanced'
  return difference > 0 ? 'over' : 'short'
}

/** Formats a number as money with thousands separators, e.g. 1,020.50. */
export function formatMoney(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

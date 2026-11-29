import { describe, expect, it } from 'vitest'

import {
  buildSubmission,
  calculateTotals,
  formatAmount,
  getVarianceStatus,
  parseAmount,
  summarizeSubmissions,
} from './calculations'
import { cashReportSchema, emptyCashReport, todayLocal, type CashReportValues } from './schema'

const values = (overrides: Partial<CashReportValues>): CashReportValues => ({
  ...emptyCashReport('2026-11-29'),
  counter: '3',
  cashier: 'Ana',
  ...overrides,
})

describe('parseAmount / formatAmount', () => {
  it('treats blank and invalid input as 0', () => {
    expect(parseAmount('')).toBe(0)
    expect(parseAmount(undefined)).toBe(0)
    expect(parseAmount('abc')).toBe(0)
    expect(parseAmount('12.5')).toBe(12.5)
  })

  it('formats to two decimals and leaves blanks blank', () => {
    expect(formatAmount('12.5')).toBe('12.50')
    expect(formatAmount(' 3 ')).toBe('3.00')
    expect(formatAmount('')).toBe('')
  })
})

describe('calculateTotals', () => {
  it('sums every payment plus the senior discount', () => {
    const { totalInputs, difference } = calculateTotals(
      values({ firstDeposit: '1000', coins: '25.5', gcash: '200', senior: '50', zreading: '1300' }),
    )
    expect(totalInputs).toBe(1275.5)
    expect(difference).toBe(24.5)
  })

  it('avoids floating-point drift', () => {
    expect(calculateTotals(values({ debit: '0.1', visa: '0.2', zreading: '0.3' })).difference).toBe(
      0,
    )
  })
})

describe('buildSubmission', () => {
  it('normalizes the saved report and gives it a client id', () => {
    const now = new Date('2026-11-29T10:00:00.000Z')
    const submission = buildSubmission(
      values({ cashier: '  Ana  ', firstDeposit: '500', cod: '99.9', zreading: '600' }),
      now,
    )

    expect(submission).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      ...emptyCashReport('2026-11-29'),
      counter: '3',
      cashier: 'Ana',
      firstDeposit: '500.00',
      cod: '99.90',
      zreading: '600.00',
      totalInputs: '599.90',
      difference: '0.10',
      timestamp: '2026-11-29T10:00:00.000Z',
    })
  })
})

describe('summarizeSubmissions / getVarianceStatus', () => {
  it('nets variance across all entries', () => {
    const a = buildSubmission(values({ firstDeposit: '100', zreading: '110' }))
    const b = buildSubmission(values({ firstDeposit: '100', zreading: '95' }))
    expect(summarizeSubmissions([a, b]).difference).toBe(5)
    expect(summarizeSubmissions([]).difference).toBe(0)
  })

  it('classifies the variance', () => {
    expect(getVarianceStatus(0)).toBe('balanced')
    expect(getVarianceStatus(0.004)).toBe('balanced')
    expect(getVarianceStatus(10)).toBe('over')
    expect(getVarianceStatus(-0.5)).toBe('short')
  })
})

describe('cashReportSchema', () => {
  it('requires date, counter, cashier and Z-reading', () => {
    const result = cashReportSchema.safeParse(emptyCashReport())
    expect(result.success).toBe(false)
    const paths = result.error?.issues.map((i) => i.path[0])
    expect(paths).toEqual(expect.arrayContaining(['date', 'counter', 'cashier', 'zreading']))
  })

  it('accepts blank optional amounts and rejects non-numeric ones', () => {
    expect(cashReportSchema.safeParse(values({ zreading: '10' })).success).toBe(true)
    expect(cashReportSchema.safeParse(values({ zreading: '10', visa: '12x' })).success).toBe(false)
  })
})

describe('todayLocal', () => {
  it('uses the local calendar date', () => {
    expect(todayLocal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

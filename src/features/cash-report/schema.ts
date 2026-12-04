import { z } from 'zod'

/** Payment amounts that add up to the cashier's total inputs. */
export const PAYMENT_FIELDS = [
  { name: 'firstDeposit', label: 'First Deposit' },
  { name: 'secondDeposit', label: 'Second Deposit' },
  { name: 'thirdDeposit', label: 'Third Deposit' },
  { name: 'coins', label: 'Coins' },
  { name: 'debit', label: 'Debit' },
  { name: 'visa', label: 'Visa' },
  { name: 'cheque', label: 'Cheque' },
  { name: 'giftCert', label: 'Gift Certificate' },
  { name: 'gcash', label: 'GCash' },
  { name: 'cod', label: 'COD' },
] as const

/** Senior discount also counts toward total inputs, but sits next to the Z-reading. */
export const SENIOR_FIELD = { name: 'senior', label: 'Senior Discount' } as const

export const ZREADING_FIELD = { name: 'zreading', label: 'Z-Reading (Counter Total)' } as const

/** Every field summed into `totalInputs`. */
export const INPUT_FIELD_NAMES = [...PAYMENT_FIELDS.map((f) => f.name), SENIOR_FIELD.name] as const

export type InputFieldName = (typeof INPUT_FIELD_NAMES)[number]
export type AmountFieldName = InputFieldName | typeof ZREADING_FIELD.name

const isAmount = (value: string) => value !== '' && Number.isFinite(Number(value))

const optionalAmount = z
  .string()
  .trim()
  .refine((v) => v === '' || isAmount(v), 'Enter a valid amount')

const requiredAmount = z
  .string()
  .trim()
  .min(1, 'Z-Reading is required')
  .refine(isAmount, 'Enter a valid amount')

export const cashReportSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  counter: z.string().min(1, 'Select a counter'),
  cashier: z.string().trim().min(1, 'Cashier is required'),
  firstDeposit: optionalAmount,
  secondDeposit: optionalAmount,
  thirdDeposit: optionalAmount,
  coins: optionalAmount,
  debit: optionalAmount,
  visa: optionalAmount,
  cheque: optionalAmount,
  giftCert: optionalAmount,
  gcash: optionalAmount,
  cod: optionalAmount,
  senior: optionalAmount,
  zreading: requiredAmount,
})

export type CashReportValues = z.infer<typeof cashReportSchema>

/** A report saved in the browser, waiting to be uploaded. */
export type Submission = CashReportValues & {
  /** Client-generated UUID; becomes `cash_reports.client_id` so re-uploads are ignored. */
  id: string
  totalInputs: string
  difference: string
  timestamp: string
}

/** Today's date as YYYY-MM-DD in the device's local time zone. */
export function todayLocal(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function emptyCashReport(date = ''): CashReportValues {
  return {
    date,
    counter: '',
    cashier: '',
    firstDeposit: '',
    secondDeposit: '',
    thirdDeposit: '',
    coins: '',
    debit: '',
    visa: '',
    cheque: '',
    giftCert: '',
    gcash: '',
    cod: '',
    senior: '',
    zreading: '',
  }
}

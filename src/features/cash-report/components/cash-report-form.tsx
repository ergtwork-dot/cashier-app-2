'use client'

import { useEffect } from 'react'
import { FormProvider, useForm, useFormContext } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { SaveIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Separator } from '@/components/ui/separator'
import { COUNTER_COUNT } from '@/lib/config'

import { buildSubmission } from '../calculations'
import { useCashierNames } from '../hooks'
import {
  cashReportSchema,
  emptyCashReport,
  PAYMENT_FIELDS,
  SENIOR_FIELD,
  todayLocal,
  ZREADING_FIELD,
  type CashReportValues,
} from '../schema'
import { useSubmissionsStore } from '../store'
import { AmountField } from './amount-field'

const COUNTERS = Array.from({ length: COUNTER_COUNT }, (_, i) => String(i + 1))

/** Owns the form state so the form and the summary both see the values as they're typed. */
export function CashReportFormProvider({ children }: { children: React.ReactNode }) {
  const form = useForm<CashReportValues>({
    resolver: zodResolver(cashReportSchema),
    defaultValues: emptyCashReport(),
  })
  const { reset } = form

  // The page is pre-rendered at build time, so fill in "today" on the device.
  useEffect(() => {
    reset(emptyCashReport(todayLocal()))
  }, [reset])

  return <FormProvider {...form}>{children}</FormProvider>
}

export function CashReportForm() {
  const addSubmission = useSubmissionsStore((s) => s.addSubmission)
  const cashierNames = useCashierNames()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useFormContext<CashReportValues>()

  const onValid = (values: CashReportValues) => {
    addSubmission(buildSubmission(values))
    toast.success(`Report saved locally for Counter ${values.counter} (${values.cashier.trim()})`)
    reset(emptyCashReport(todayLocal()))
  }

  const onInvalid = () => toast.error('Please fill in all required fields.')

  return (
    <form
      id="cash-report-form"
      noValidate
      onSubmit={handleSubmit(onValid, onInvalid)}
      className="grid gap-4"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Field data-invalid={!!errors.date}>
          <FieldLabel htmlFor="date">Date</FieldLabel>
          <Input
            id="date"
            type="date"
            className="h-10"
            aria-invalid={!!errors.date}
            {...register('date')}
          />
          <FieldError errors={[errors.date]} />
        </Field>

        <Field data-invalid={!!errors.counter}>
          <FieldLabel htmlFor="counter">Counter</FieldLabel>
          <NativeSelect
            id="counter"
            className="w-full [&_select]:h-10"
            aria-invalid={!!errors.counter}
            {...register('counter')}
          >
            <NativeSelectOption value="" disabled>
              Counter #
            </NativeSelectOption>
            {COUNTERS.map((n) => (
              <NativeSelectOption key={n} value={n}>
                {n}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldError errors={[errors.counter]} />
        </Field>

        <Field data-invalid={!!errors.cashier}>
          <FieldLabel htmlFor="cashier">Cashier</FieldLabel>
          <Input
            id="cashier"
            type="text"
            autoComplete="off"
            placeholder="Enter or select cashier name"
            list="cashier-names"
            className="h-10"
            aria-invalid={!!errors.cashier}
            {...register('cashier')}
          />
          <datalist id="cashier-names">
            {cashierNames.data?.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <CashierNamesStatus {...cashierNames} />
          <FieldError errors={[errors.cashier]} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {PAYMENT_FIELDS.map((field) => (
          <AmountField key={field.name} name={field.name} label={field.label} />
        ))}
      </div>

      <Separator />

      <div className="grid grid-cols-2 gap-3">
        <AmountField name={SENIOR_FIELD.name} label={SENIOR_FIELD.label} />
        <AmountField name={ZREADING_FIELD.name} label={ZREADING_FIELD.label} emphasis />
      </div>

      <Separator className="mt-2" />

      <Button type="submit" size="lg" className="h-12 w-full rounded-xl text-base shadow-md">
        <SaveIcon />
        Save Local Report
      </Button>
    </form>
  )
}

function CashierNamesStatus({
  isPending,
  isError,
  error,
  data,
}: ReturnType<typeof useCashierNames>) {
  if (isPending) return <FieldDescription>Loading cashier names…</FieldDescription>
  if (isError) {
    return (
      <FieldDescription className="text-destructive">
        Couldn&apos;t load cashier names ({error.message}). You can still type a name.
      </FieldDescription>
    )
  }
  if (data.length === 0) {
    return (
      <FieldDescription className="text-destructive">
        No cashier names found. Add them to the cashiers table in Supabase.
      </FieldDescription>
    )
  }
  return null
}

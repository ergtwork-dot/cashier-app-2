'use client'

import { useFormContext } from 'react-hook-form'
import { cn } from 'cn'

import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { formatAmount } from '../calculations'
import type { AmountFieldName, CashReportValues } from '../schema'

type AmountFieldProps = {
  name: AmountFieldName
  label: string
  /** Highlights the field (used for the Z-reading). */
  emphasis?: boolean
}

export function AmountField({ name, label, emphasis = false }: AmountFieldProps) {
  const {
    register,
    setValue,
    formState: { errors, isSubmitted },
  } = useFormContext<CashReportValues>()
  const error = errors[name]

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input
        id={name}
        type="number"
        inputMode="decimal"
        step="0.01"
        placeholder="0.00"
        aria-invalid={!!error}
        className={cn(
          'h-10 text-right font-mono tabular-nums',
          emphasis && 'h-11 bg-yellow-50 text-lg font-bold',
        )}
        {...register(name, {
          onBlur: (e: React.FocusEvent<HTMLInputElement>) =>
            setValue(name, formatAmount(e.target.value), { shouldValidate: isSubmitted }),
        })}
      />
      <FieldError errors={[error]} />
    </Field>
  )
}

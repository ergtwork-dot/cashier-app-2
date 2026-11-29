import { cn } from 'cn'

import { Badge } from '@/components/ui/badge'

import { formatMoney as money, getVarianceStatus } from '../calculations'

type VarianceCardProps = {
  title: string
  difference: number
  /** Extra label/value lines shown above the difference. */
  rows?: { label: string; value: string }[]
  /** Shown in place of the status badge when there's nothing to compare yet. */
  placeholder?: string
  className?: string
}

export function VarianceCard({
  title,
  difference,
  rows,
  placeholder,
  className,
}: VarianceCardProps) {
  const status = getVarianceStatus(difference)
  const headingId = `${title.toLowerCase().replace(/\W+/g, '-')}-heading`

  return (
    <section
      aria-labelledby={headingId}
      className={cn('rounded-lg bg-muted p-4 shadow-inner', className)}
    >
      <h3 id={headingId} className="text-sm font-medium text-muted-foreground">
        {title}
      </h3>

      {rows && (
        <dl className="mt-2 space-y-0.5 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="font-mono tabular-nums">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div
        className={cn(
          'mt-2 text-xl font-bold tabular-nums',
          placeholder
            ? 'text-muted-foreground'
            : difference >= 0
              ? 'text-success'
              : 'text-destructive',
        )}
      >
        Difference: {money(difference)}
      </div>

      {placeholder ? (
        <p className="mt-3 text-sm text-muted-foreground">{placeholder}</p>
      ) : (
        <Badge
          className={cn(
            'mt-3 h-auto px-3 py-1 text-sm',
            status === 'short'
              ? 'bg-destructive/10 text-destructive'
              : 'bg-success/15 text-success',
          )}
        >
          Status:{' '}
          {status === 'balanced'
            ? 'Balanced'
            : status === 'over'
              ? `Over (+${money(difference)})`
              : `Short (${money(difference)})`}
        </Badge>
      )}
    </section>
  )
}

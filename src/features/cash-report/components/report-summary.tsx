'use client'

import { useState } from 'react'
import { UploadIcon } from 'lucide-react'
import { cn } from 'cn'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import { getVarianceStatus, summarizeSubmissions } from '../calculations'
import { useUploadSubmissions } from '../hooks'
import { useSubmissionsStore } from '../store'
import { UploadProgressDialog } from './upload-progress-dialog'

type ProgressState = { open: boolean; value: number; status: string }

const CLOSED: ProgressState = { open: false, value: 0, status: '' }
const SUCCESS_HOLD_MS = 1200

export function ReportSummary() {
  const submissions = useSubmissionsStore((s) => s.submissions)
  const removeSubmissions = useSubmissionsStore((s) => s.removeSubmissions)
  const upload = useUploadSubmissions()
  const [progress, setProgress] = useState<ProgressState>(CLOSED)

  const { difference } = summarizeSubmissions(submissions)
  const status = getVarianceStatus(difference)

  const handleUpload = () => {
    if (submissions.length === 0) {
      toast.info('There are no unsynced entries to upload.')
      return
    }

    const batch = submissions
    setProgress({ open: true, value: 25, status: 'Connecting to Google Sheets...' })

    upload.mutate(batch, {
      onSuccess: () => {
        removeSubmissions(batch)
        setProgress({ open: true, value: 100, status: 'Upload complete!' })
        setTimeout(() => {
          setProgress(CLOSED)
          toast.success(`Successfully uploaded ${batch.length} records!`)
        }, SUCCESS_HOLD_MS)
      },
      onError: (error) => {
        setProgress(CLOSED)
        toast.error('Upload failed', {
          description: `Your unsynced entries have been kept safe. Please check your internet connection and try again. Error: ${error.message}`,
          duration: 10_000,
        })
      },
    })
  }

  return (
    <aside className="flex w-full flex-col border-t pt-6 lg:w-72 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
      <h2 className="mb-4 text-2xl font-bold">Report Summary</h2>

      <div className="mb-6 rounded-lg bg-muted p-4 shadow-inner">
        <div className="text-sm font-medium text-muted-foreground">Calculated Variance</div>
        <div
          className={cn(
            'mt-1 text-xl font-bold tabular-nums',
            difference >= 0 ? 'text-success' : 'text-destructive',
          )}
        >
          Difference: {difference.toFixed(2)}
        </div>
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
              ? `Over (+${difference.toFixed(2)})`
              : `Short (${difference.toFixed(2)})`}
        </Badge>
      </div>

      <h3 className="mb-2 text-lg font-semibold">Unsynced Entries</h3>
      <ul className="mb-6 max-h-56 flex-1 space-y-1 overflow-y-auto text-sm">
        {submissions.length === 0 ? (
          <li className="text-xs text-muted-foreground">No unsynced reports.</li>
        ) : (
          submissions.map((entry) => (
            <li key={entry.timestamp} className="rounded-lg border bg-muted/50 p-2">
              <span className="font-semibold">{entry.cashier || 'Unknown'}</span>
              <span className="block text-xs text-muted-foreground">
                {entry.date} on Counter {entry.counter || '-'}
              </span>
            </li>
          ))
        )}
      </ul>

      <div className="mt-auto border-t pt-4">
        <Button
          type="button"
          size="lg"
          onClick={handleUpload}
          disabled={submissions.length === 0 || upload.isPending}
          className="h-12 w-full rounded-xl bg-purple-600 text-base text-white shadow-md hover:bg-purple-700"
        >
          <UploadIcon />
          Upload to Google Sheets
        </Button>
      </div>

      <UploadProgressDialog
        open={progress.open}
        progress={progress.value}
        status={progress.status}
      />
    </aside>
  )
}

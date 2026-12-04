'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'

type UploadProgressDialogProps = {
  open: boolean
  progress: number
  status: string
}

/** Blocking overlay shown while a batch uploads; it can't be dismissed. */
export function UploadProgressDialog({ open, progress, status }: UploadProgressDialogProps) {
  return (
    <Dialog open={open}>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-sm"
      >
        <DialogHeader>
          <DialogTitle>Uploading data batch…</DialogTitle>
          <DialogDescription>
            Please keep this window open until the upload is complete.
          </DialogDescription>
        </DialogHeader>

        <Progress value={progress} className="h-3 [&>*]:bg-purple-600" />

        <p className="flex items-center justify-between text-sm font-medium">
          <span className="text-purple-600">{progress}%</span>
          <span className="text-muted-foreground" aria-live="polite">
            {status}
          </span>
        </p>
      </DialogContent>
    </Dialog>
  )
}

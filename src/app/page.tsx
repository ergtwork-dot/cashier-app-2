import {
  CashReportForm,
  CashReportFormProvider,
} from '@/features/cash-report/components/cash-report-form'
import { ReportSummary } from '@/features/cash-report/components/report-summary'

export default function HomePage() {
  return (
    <div className="flex min-h-screen items-start justify-center bg-slate-100 p-4 sm:p-6">
      <CashReportFormProvider>
        <main className="flex w-full max-w-6xl flex-col gap-6 rounded-2xl bg-card p-6 shadow-xl lg:flex-row">
          <section className="flex-1">
            <h1 className="mb-6 border-b pb-2 text-3xl font-bold">End-of-Day Cash Report</h1>
            <CashReportForm />
          </section>
          <ReportSummary />
        </main>
      </CashReportFormProvider>
    </div>
  )
}

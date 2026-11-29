import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/components/ui/sonner'

import { useSubmissionsStore } from '../store'
import { CashReportForm, CashReportFormProvider } from './cash-report-form'
import { ReportSummary } from './report-summary'

function renderApp() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <CashReportFormProvider>
        <CashReportForm />
        <ReportSummary />
      </CashReportFormProvider>
      <Toaster />
    </QueryClientProvider>,
  )
}

const jsonResponse = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), { status: 200, ...init })

describe('cash report flow', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    useSubmissionsStore.setState({ submissions: [] })
    fetchMock.mockImplementation(async (_url, init) =>
      init?.method === 'POST' ? jsonResponse({ result: 'success' }) : jsonResponse(['Ana', 'Ben']),
    )
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows validation errors instead of saving an incomplete report', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: /save local report/i }))

    expect(await screen.findByText('Select a counter')).toBeInTheDocument()
    expect(screen.getByText('Cashier is required')).toBeInTheDocument()
    expect(screen.getByText('Z-Reading is required')).toBeInTheDocument()
    expect(useSubmissionsStore.getState().submissions).toHaveLength(0)
  })

  it('uses text amount inputs (no wheel/arrow stepping) and rejects non-numbers', async () => {
    const user = userEvent.setup()
    renderApp()
    const visa = screen.getByLabelText('Visa')

    expect(visa).toHaveAttribute('type', 'text')
    expect(visa).toHaveAttribute('inputmode', 'decimal')

    await user.type(visa, '12abc')
    await user.click(screen.getByRole('button', { name: /save local report/i }))

    expect(await screen.findByText('Enter a valid amount')).toBeInTheDocument()
    expect(useSubmissionsStore.getState().submissions).toHaveLength(0)
  })

  it('updates the variance live while typing, before saving', async () => {
    const user = userEvent.setup()
    renderApp()
    const live = screen.getByRole('region', { name: 'This Report' })

    expect(within(live).getByText('Enter the Z-Reading to see the status.')).toBeInTheDocument()

    await user.type(screen.getByLabelText('First Deposit'), '1000')
    await user.type(screen.getByLabelText('Visa'), '250')
    expect(within(live).getByText('1,250.00')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Z-Reading (Counter Total)'), '1200')
    expect(within(live).getByText('Difference: -50.00')).toBeInTheDocument()
    expect(within(live).getByText(/Short \(-50\.00\)/)).toBeInTheDocument()

    await user.type(screen.getByLabelText('Senior Discount'), '0')
    await user.clear(screen.getByLabelText('Z-Reading (Counter Total)'))
    await user.type(screen.getByLabelText('Z-Reading (Counter Total)'), '1250')
    expect(within(live).getByText(/Balanced/)).toBeInTheDocument()

    expect(useSubmissionsStore.getState().submissions).toHaveLength(0)
  })

  it('saves a report locally, shows it as unsynced, then uploads it', async () => {
    const user = userEvent.setup()
    renderApp()

    // Cashier names load from the sheet.
    await waitFor(() => expect(document.querySelectorAll('#cashier-names option')).toHaveLength(2))

    await user.selectOptions(screen.getByLabelText('Counter'), '4')
    await user.type(screen.getByLabelText('Cashier'), 'Ana')
    await user.type(screen.getByLabelText('First Deposit'), '1000')
    await user.type(screen.getByLabelText('Coins'), '20.5')
    await user.type(screen.getByLabelText('Z-Reading (Counter Total)'), '1025')
    await user.tab()
    expect(screen.getByLabelText('Z-Reading (Counter Total)')).toHaveValue('1025.00')

    await user.click(screen.getByRole('button', { name: /save local report/i }))

    await waitFor(() => expect(useSubmissionsStore.getState().submissions).toHaveLength(1))
    const [saved] = useSubmissionsStore.getState().submissions
    expect(saved).toMatchObject({
      counter: '4',
      cashier: 'Ana',
      firstDeposit: '1000.00',
      coins: '20.50',
      zreading: '1025.00',
      totalInputs: '1020.50',
      difference: '4.50',
    })

    // The unsynced total reflects the saved entry; the form and live card reset.
    const unsynced = screen.getByRole('region', { name: 'Unsynced Total (1)' })
    expect(within(unsynced).getByText('Difference: 4.50')).toBeInTheDocument()
    expect(within(unsynced).getByText(/Over \(\+4\.50\)/)).toBeInTheDocument()
    expect(screen.getByLabelText('Cashier')).toHaveValue('')
    const live = screen.getByRole('region', { name: 'This Report' })
    expect(within(live).getByText('Difference: 0.00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /upload to google sheets/i }))

    await waitFor(() => expect(useSubmissionsStore.getState().submissions).toHaveLength(0))
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(JSON.parse(post?.[1]?.body as string)).toEqual([saved])
    expect(
      await screen.findByText('Successfully uploaded 1 records!', {}, { timeout: 3000 }),
    ).toBeInTheDocument()
  })

  it('keeps entries when the upload fails', async () => {
    const user = userEvent.setup()
    fetchMock.mockImplementation(async (_url, init) =>
      init?.method === 'POST'
        ? jsonResponse({}, { status: 500, statusText: 'Server Error' })
        : jsonResponse(['Ana']),
    )
    renderApp()

    await user.selectOptions(screen.getByLabelText('Counter'), '1')
    await user.type(screen.getByLabelText('Cashier'), 'Ana')
    await user.type(screen.getByLabelText('Z-Reading (Counter Total)'), '10')
    await user.click(screen.getByRole('button', { name: /save local report/i }))
    await user.click(await screen.findByRole('button', { name: /upload to google sheets/i }))

    expect(await screen.findByText('Upload failed')).toBeInTheDocument()
    expect(useSubmissionsStore.getState().submissions).toHaveLength(1)
  })
})

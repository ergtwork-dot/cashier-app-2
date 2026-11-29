import { beforeEach, describe, expect, it } from 'vitest'

import { STORAGE_KEY } from '@/lib/config'

import { buildSubmission } from './calculations'
import { emptyCashReport } from './schema'
import { useSubmissionsStore } from './store'

const entry = (cashier: string) =>
  buildSubmission({ ...emptyCashReport('2026-11-29'), counter: '1', cashier, zreading: '10' })

describe('useSubmissionsStore persistence', () => {
  beforeEach(() => {
    useSubmissionsStore.setState({ submissions: [] })
  })

  it('loads entries saved by the old Vite app (a plain array)', async () => {
    const legacy = [entry('Ana'), entry('Ben')]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy))

    await useSubmissionsStore.persist.rehydrate()

    expect(useSubmissionsStore.getState().submissions).toEqual(legacy)
  })

  it('gives pre-Supabase entries a stable id and saves it right away', async () => {
    const legacy: Partial<ReturnType<typeof entry>> = entry('Ana')
    delete legacy.id
    localStorage.setItem(STORAGE_KEY, JSON.stringify([legacy]))

    await useSubmissionsStore.persist.rehydrate()

    const [loaded] = useSubmissionsStore.getState().submissions
    expect(loaded?.id).toMatch(/^[0-9a-f-]{36}$/)
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as { id?: string }[]
    expect(stored[0]?.id).toBe(loaded?.id)
  })

  it('keeps writing a plain array so older builds can still read it', async () => {
    await useSubmissionsStore.persist.rehydrate()
    useSubmissionsStore.getState().addSubmission(entry('Ana'))

    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    expect(Array.isArray(stored)).toBe(true)
    expect(stored).toHaveLength(1)
  })

  it('removes only the uploaded entries and clears the key when empty', async () => {
    await useSubmissionsStore.persist.rehydrate()
    const { addSubmission, removeSubmissions } = useSubmissionsStore.getState()
    addSubmission(entry('Ana'))
    const uploaded = useSubmissionsStore.getState().submissions
    addSubmission(entry('Saved mid-upload'))

    removeSubmissions(uploaded)
    expect(useSubmissionsStore.getState().submissions.map((s) => s.cashier)).toEqual([
      'Saved mid-upload',
    ])

    removeSubmissions(useSubmissionsStore.getState().submissions)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('ignores corrupt storage', async () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    await useSubmissionsStore.persist.rehydrate()
    expect(useSubmissionsStore.getState().submissions).toEqual([])
  })
})

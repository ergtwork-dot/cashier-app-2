import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'

import { STORAGE_KEY } from '@/lib/config'

import type { Submission } from './schema'

type SubmissionsState = {
  submissions: Submission[]
  addSubmission: (submission: Submission) => void
  /** Removes exactly the given entries (so anything saved mid-upload is kept). */
  removeSubmissions: (uploaded: Submission[]) => void
}

/**
 * Keeps localStorage in the Vite app's format, a plain JSON array of submissions,
 * so existing unsynced entries still load and older builds can still read them.
 * zustand's persist middleware expects `{ state, version }`, so this adapts both ways.
 */
export const arrayStorage: StateStorage = {
  getItem: (name) => {
    const raw = localStorage.getItem(name)
    if (raw === null) return null
    try {
      const parsed: unknown = JSON.parse(raw)
      const stored: Partial<Submission>[] = Array.isArray(parsed) ? parsed : []
      // Entries saved before the Supabase switch have no id. Assign one and
      // write it back now, so a retried upload reuses the same id.
      const submissions = stored.map((s) => (s.id ? s : { ...s, id: crypto.randomUUID() }))
      if (submissions.some((s, i) => s !== stored[i])) {
        localStorage.setItem(name, JSON.stringify(submissions))
      }
      return JSON.stringify({ state: { submissions }, version: 0 })
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    const { state } = JSON.parse(value) as { state: { submissions: Submission[] } }
    if (state.submissions.length === 0) {
      localStorage.removeItem(name)
    } else {
      localStorage.setItem(name, JSON.stringify(state.submissions))
    }
  },
  removeItem: (name) => localStorage.removeItem(name),
}

export const useSubmissionsStore = create<SubmissionsState>()(
  persist(
    (set) => ({
      submissions: [],
      addSubmission: (submission) =>
        set((state) => ({ submissions: [...state.submissions, submission] })),
      removeSubmissions: (uploaded) =>
        set((state) => ({
          submissions: state.submissions.filter((sub) => !uploaded.includes(sub)),
        })),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => arrayStorage),
      partialize: ({ submissions }) => ({ submissions }),
      // The page is statically pre-rendered, so read localStorage only after
      // mount (see Providers) to avoid a hydration mismatch.
      skipHydration: true,
    },
  ),
)

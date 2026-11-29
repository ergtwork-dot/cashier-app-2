import { useMutation, useQuery } from '@tanstack/react-query'

import { fetchCashierNames, uploadSubmissions } from './api'

export const cashierNamesQueryKey = ['cashier-names'] as const

export function useCashierNames() {
  return useQuery({
    queryKey: cashierNamesQueryKey,
    queryFn: fetchCashierNames,
    staleTime: 60 * 60 * 1000,
  })
}

export function useUploadSubmissions() {
  return useMutation({ mutationFn: uploadSubmissions })
}

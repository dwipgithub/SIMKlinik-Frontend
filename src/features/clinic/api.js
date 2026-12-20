import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'

const KEY = ['clinic']

export const useClinic = () => useQuery({ queryKey: KEY, queryFn: () => api.get('/clinic'), staleTime: 60_000 })

export function useSaveClinic() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (profile) => api.put('/clinic', profile),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })
}

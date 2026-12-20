import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'

export const useAccess = () => useQuery({ queryKey: ['access'], queryFn: () => api.get('/access') })

export function useSaveAccess() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (access) => api.put('/access', { access }),
    onSuccess: () => queryClient.invalidateQueries(), // menu sendiri bisa ikut berubah
  })
}

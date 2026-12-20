import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import { ME_KEY } from '../../api/queryClient'

// Menghasilkan null jika belum masuk.
export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: () =>
      api.get('/auth/me').catch((error) => {
        if (error.status === 401) return null
        throw error
      }),
    staleTime: 5 * 60_000,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values) => api.post('/auth/login', values),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  })
}

// Data pengguna sebelumnya dihapus agar tidak terlihat oleh pengguna berikutnya.
function useSignedOut() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== ME_KEY[0] })
    queryClient.setQueryData(ME_KEY, null)
  }
}

export function useLogout() {
  return useMutation({ mutationFn: () => api.post('/auth/logout'), onSuccess: useSignedOut() })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: ({ oldPassword, newPassword }) => api.post('/auth/change-password', { oldPassword, newPassword }),
    onSuccess: useSignedOut(),
  })
}

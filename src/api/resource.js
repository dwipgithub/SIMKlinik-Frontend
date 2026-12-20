import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'

const SYNC_POLL_MS = 3_000

const isSyncing = (item) => item.sync?.status === 'pending' || item.sync?.status === 'processing'

// Membuat hook standar untuk data dengan endpoint /<path>, /<path>/:id, dan /<path>/:id/<aksi>.
export function createResource(path) {
  // Perubahan satu data bisa memengaruhi tampilan data lain, jadi semuanya disegarkan.
  const useChange = (mutationFn) => {
    const queryClient = useQueryClient()
    return useMutation({
      mutationFn,
      // Tidak ditunggu: form yang dimuat ulang oleh data baru akan kehilangan notifikasinya.
      onSuccess: () => {
        queryClient.invalidateQueries()
      },
    })
  }

  return {
    useList: (params = {}, options = {}) =>
      useQuery({
        queryKey: [path, params],
        queryFn: () => api.get(`/${path}?${new URLSearchParams(params)}`),
        placeholderData: (previous) => previous,
        // Status kirim diperbarui sendiri selama masih ada yang diproses.
        refetchInterval: (query) => (query.state.data?.items.some(isSyncing) ? SYNC_POLL_MS : false),
        ...options,
      }),
    useDetail: (id) =>
      useQuery({ queryKey: [path, 'detail', id], queryFn: () => api.get(`/${path}/${id}`), refetchOnWindowFocus: false }),
    useSave: () => useChange(({ id, ...values }) => (id ? api.put(`/${path}/${id}`, values) : api.post(`/${path}`, values))),
    useAction: (action) => useChange((id) => api.post(`/${path}/${id}/${action}`)),
    // Aksi yang membawa data: mutate({ id, ...data }).
    useSubmit: (action, method = 'post') => useChange(({ id, ...values }) => api[method](`/${path}/${id}/${action}`, values)),
  }
}

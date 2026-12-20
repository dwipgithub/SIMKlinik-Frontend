import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { api } from '../../api/client'

const KEY = 'satusehat'
const REFRESH_MS = 15_000

// Menit akhir yang dipilih ikut dihitung penuh, jadi `until` adalah awal menit berikutnya.
export function periodParams([from, to] = []) {
  return {
    ...(from && { from: from.startOf('minute').toISOString() }),
    ...(to && { until: to.startOf('minute').add(1, 'minute').toISOString() }),
  }
}

// Alamat halaman SATUSEHAT yang langsung tersaring, dipakai dari Beranda.
export const monitorUrl = (resource, period) => `/satusehat?${new URLSearchParams({ resource, ...periodParams(period) })}`

// Kebalikan periodParams.
export function periodFrom(params) {
  const [from, until] = [params.get('from'), params.get('until')].map((value) => (value && dayjs(value).isValid() ? dayjs(value) : null))
  return from || until ? [from, until && until.subtract(1, 'minute')] : []
}

// `period` adalah [dari, sampai] menurut waktu data masuk antrean. Masing-masing boleh kosong.
export const useSummary = (period) => {
  const params = periodParams(period)
  return useQuery({
    queryKey: [KEY, 'summary', params],
    queryFn: () => api.get(`/satusehat/summary?${new URLSearchParams(params)}`),
    placeholderData: (previous) => previous,
    refetchInterval: REFRESH_MS,
  })
}

export const useJobs = ({ period, ...filter }) => {
  const params = { ...filter, ...periodParams(period) }
  return useQuery({
    queryKey: [KEY, 'jobs', params],
    queryFn: () => api.get(`/satusehat/jobs?${new URLSearchParams(params)}`),
    placeholderData: (previous) => previous,
    refetchInterval: REFRESH_MS,
  })
}

export const useJobDetail = (id) =>
  useQuery({
    queryKey: [KEY, 'job', id],
    queryFn: () => api.get(`/satusehat/jobs/${id}`),
    enabled: Boolean(id),
  })

export function useRetryJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => api.post(`/satusehat/jobs/${id}/retry`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  })
}

// Mengirim ulang semua yang gagal, sesuai periode dan jenis data yang sedang disaring.
export function useRetryFailed() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ period, resource }) =>
      api.post(`/satusehat/retry-failed?${new URLSearchParams({ ...periodParams(period), ...(resource && { resource }) })}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [KEY] }),
  })
}

export const useTestConnection = () => useMutation({ mutationFn: () => api.post('/satusehat/test-connection') })

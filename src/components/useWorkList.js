import dayjs from 'dayjs'
import { useState } from 'react'
import { periodParams } from '../features/satusehat/api'
import { useDebounced } from '../lib/useDebounced'
import { useToday } from '../lib/useToday'
import { DEFAULT_PAGE_SIZE } from './pagination'

const REFRESH_MS = 10_000

// Saringan untuk yang tertinggal: semua tanggal sebelum hari ini.
export const overdue = (status) => ({ status, period: [undefined, dayjs().subtract(1, 'day')] })

const dateParams = ([from, to]) => ({
  ...(from && { from: from.format('YYYY-MM-DD') }),
  ...(to && { to: to.format('YYYY-MM-DD') }),
})

// Daftar kerja petugas: disaring di server per pasien, tanggal, dan status jika ada, serta menyegarkan sendiri.
// Dipasangkan dengan WorkFilter dan WorkPagination. `params` berisi saringan lain dari halamannya.
// `daily` untuk daftar kunjungan: awalnya hari ini saja, dan tanggalnya adalah tanggal kunjungan.
// `initial` mengganti sebagian saringan awal, misalnya overdue() dari pengingat di Beranda.
export function useWorkList(resource, params, { daily = false, status, pageSize = DEFAULT_PAGE_SIZE, initial } = {}) {
  // Periode null berarti "hari ini", agar ikut berganti setelah tengah malam.
  const [filter, setFilter] = useState({ status, search: '', period: daily ? null : [], page: 1, pageSize, ...initial })
  const today = dayjs(useToday())
  const period = filter.period ?? [today, today]
  const search = useDebounced(filter.search.trim())
  const list = resource.useList(
    { ...params, ...(filter.status && { status: filter.status }), search, ...(daily ? dateParams : periodParams)(period), page: filter.page, pageSize: filter.pageSize },
    { refetchInterval: REFRESH_MS },
  )

  // Data terakhir di halaman ini bisa pindah status setelah dikerjakan.
  const lastPage = Math.max(1, Math.ceil((list.data?.total ?? 0) / filter.pageSize))
  if (list.data && !list.isPlaceholderData && filter.page > lastPage) setFilter({ ...filter, page: lastPage })

  return {
    list,
    filter: { ...filter, period },
    pagination: {
      current: filter.page,
      pageSize: filter.pageSize,
      onChange: (page, size) => setFilter({ ...filter, page, pageSize: size }),
    },
    isFiltered: Boolean(search || (filter.period ?? []).some(Boolean)),
    change: (values) => setFilter({ ...filter, page: 1, ...values }),
  }
}

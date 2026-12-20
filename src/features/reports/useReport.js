import { useState } from 'react'
import { createResource } from '../../api/resource'
import { DEFAULT_PAGE_SIZE } from '../../components/pagination'
import { reportDates, thisMonth } from './period'

const RESOURCES = { visits: createResource('reports/visits'), revenue: createResource('reports/revenue') }

const withoutBlank = (values) => Object.fromEntries(Object.entries(values).filter(([, value]) => value))

// Laporan dengan saringan periode dan pilihan lain. `download` adalah alamat CSV dengan saringan yang sama.
export function useReport(kind, initial) {
  const [{ period, page, pageSize, ...filter }, setState] = useState(() => ({
    period: thisMonth(), page: 1, pageSize: DEFAULT_PAGE_SIZE, ...initial,
  }))
  const params = { ...reportDates(period), ...withoutBlank(filter) }
  return {
    list: RESOURCES[kind].useList({ ...params, page, pageSize }),
    filter: { period, ...filter },
    change: (values) => setState((state) => ({ ...state, page: 1, ...values })),
    pagination: { current: page, pageSize, onChange: (next, size) => setState((state) => ({ ...state, page: next, pageSize: size })) },
    download: `/api/reports/${kind}?${new URLSearchParams({ ...params, format: 'csv' })}`,
  }
}

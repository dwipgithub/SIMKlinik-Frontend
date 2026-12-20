import { Pagination, Segmented } from 'antd'
import PeriodFilter from '../features/satusehat/PeriodFilter'
import { pagerProps } from './pagination'
import SearchInput from './SearchInput'

// Saringan pasien dan tanggal untuk useWorkList, serta status jika `statuses` diisi.
// Saringan lain milik halamannya ditaruh sebagai children.
export default function WorkFilter({ work: { filter, change }, statuses, children }) {
  return (
    <div className="filter-bar">
      {statuses && <Segmented options={statuses} value={filter.status} onChange={(status) => change({ status })} />}
      <SearchInput
        label="Cari pasien"
        placeholder="Nama atau nomor rekam medis"
        value={filter.search}
        onChange={(event) => change({ search: event.target.value })}
        style={{ maxWidth: 320 }}
      />
      <PeriodFilter dateOnly value={filter.period} onChange={(period) => change({ period })} />
      {children}
    </div>
  )
}

export function WorkPagination({ work: { list, pagination } }) {
  return <Pagination {...pagerProps(list.data?.total, pagination)} />
}

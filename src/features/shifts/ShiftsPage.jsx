import { Button, Card, Tag } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { DEFAULT_PAGE_SIZE } from '../../components/pagination'
import { can } from '../../lib/access'
import { formatDateTime, formatRupiah } from '../../lib/format'
import { periodParams } from '../satusehat/api'
import PeriodFilter from '../satusehat/PeriodFilter'
import { describeDifference, shifts } from './api'

function Difference({ shift: { closedAt, countedCash, expectedCash } }) {
  if (!closedAt) return <Tag color="blue">Masih terbuka</Tag>
  const difference = countedCash - expectedCash
  return (
    <Tag color={difference === 0 ? 'green' : 'red'}>
      {describeDifference(difference)}{difference !== 0 && ` ${formatRupiah(Math.abs(difference))}`}
    </Tag>
  )
}

export default function ShiftsPage({ user }) {
  const navigate = useNavigate()
  const [{ period, page, pageSize }, setFilter] = useState({ period: [], page: 1, pageSize: DEFAULT_PAGE_SIZE })
  const list = shifts.useList({ ...periodParams(period), page, pageSize })
  const cash = (value) => (value == null ? '–' : formatRupiah(value))
  const columns = [
    { title: 'Kasir', dataIndex: 'userName', render: (name) => <strong>{name}</strong> },
    { title: 'Dibuka', dataIndex: 'openedAt', render: formatDateTime },
    { title: 'Ditutup', dataIndex: 'closedAt', render: formatDateTime },
    { title: 'Catatan', dataIndex: 'expectedCash', align: 'right', render: cash },
    { title: 'Hitungan', dataIndex: 'countedCash', align: 'right', render: cash },
    { title: 'Selisih', render: (_, shift) => <Difference shift={shift} /> },
    { title: 'Aksi', render: (_, shift) => <Button size="small" onClick={() => navigate(`/kasir/shift/${shift.id}`)}>Lihat</Button> },
  ]

  return (
    <>
      <PageHeader
        title="Riwayat Shift"
        description={can(user, 'revenue-report') ? 'Shift semua kasir beserta selisih uangnya.' : 'Shift Anda beserta selisih uangnya.'}
        actions={<Button onClick={() => navigate('/kasir')}>Kembali</Button>}
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <Card>
        <div className="filter-bar">
          <PeriodFilter dateOnly value={period} onChange={(value) => setFilter({ period: value, page: 1, pageSize })} />
        </div>
        <DataTable
          query={list}
          columns={columns}
          emptyText="Belum ada shift"
          pagination={{ current: page, pageSize, onChange: (next, size) => setFilter({ period, page: next, pageSize: size }) }}
        />
      </Card>
    </>
  )
}

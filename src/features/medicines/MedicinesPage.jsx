import { PlusOutlined } from '@ant-design/icons'
import { Button, Card, Segmented, Select, Space, Tag } from 'antd'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import ActiveTag from '../../components/ActiveTag'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { DEFAULT_PAGE_SIZE } from '../../components/pagination'
import SearchInput from '../../components/SearchInput'
import { formatNumber, formatRupiah } from '../../lib/format'
import { useDebounced } from '../../lib/useDebounced'
import { medicines } from './api'
import MedicineForm from './MedicineForm'
import ReceiveForm from './ReceiveForm'
import { STOCK_ALERTS } from './stock'
import StockAlerts from './StockAlerts'

const KINDS = [
  { value: '', label: 'Semua' },
  { value: 'medicine', label: 'Obat' },
  { value: 'vaccine', label: 'Vaksin' },
]

const STOCK_OPTIONS = [{ value: '', label: 'Semua stok' }, ...Object.entries(STOCK_ALERTS).map(([value, { label }]) => ({ value, label }))]

function StockCell({ medicine: { stock, expired, expiring, undated, minStock, unit, isActive } }) {
  const alert = stock === 0 ? 'empty' : stock <= minStock ? 'low' : null
  return (
    <>
      {formatNumber(stock)} {unit}
      {isActive && (alert || expired > 0 || expiring > 0 || undated > 0) && (
        <div>
          {alert && <Tag color={STOCK_ALERTS[alert].color}>{STOCK_ALERTS[alert].label}</Tag>}
          {expired > 0 && <Tag color="red">{formatNumber(expired)} kedaluwarsa</Tag>}
          {expiring > 0 && <Tag color="gold">{formatNumber(expiring)} segera kedaluwarsa</Tag>}
          {undated > 0 && <Tag color="orange">{formatNumber(undated)} tanpa tanggal</Tag>}
        </div>
      )}
    </>
  )
}

export default function MedicinesPage() {
  const [editing, setEditing] = useState(null) // null: tertutup, {}: tambah, {id}: ubah
  const [receiving, setReceiving] = useState(null)
  const navigate = useNavigate()
  const [params] = useSearchParams() // saringan awal dari peringatan di Beranda
  const [filter, setFilter] = useState({ search: '', kind: '', stock: params.get('stok') ?? '', page: 1, pageSize: DEFAULT_PAGE_SIZE })
  const search = useDebounced(filter.search.trim())
  const list = medicines.useList({
    search,
    kind: filter.kind,
    ...(filter.stock && { stock: filter.stock }),
    page: filter.page,
    pageSize: filter.pageSize,
  })
  const filtered = Boolean(search || filter.kind || filter.stock)
  const change = (values) => setFilter({ ...filter, page: 1, ...values })

  // Baris terakhir di halaman ini bisa hilang dari saringan, misalnya setelah stoknya ditambah.
  const lastPage = Math.max(1, Math.ceil((list.data?.total ?? 0) / filter.pageSize))
  if (list.data && !list.isPlaceholderData && filter.page > lastPage) setFilter({ ...filter, page: lastPage })

  const columns = [
    { title: 'Nama', dataIndex: 'name', render: (name, m) => <><strong>{name}</strong> {m.kind === 'vaccine' && <Tag color="purple">Vaksin</Tag>}</> },
    { title: 'Kode KFA', dataIndex: 'kfaCode' },
    { title: 'Stok', align: 'right', render: (_, m) => <StockCell medicine={m} /> },
    { title: 'Harga', dataIndex: 'price', align: 'right', render: formatRupiah },
    { title: 'Status', dataIndex: 'isActive', render: (active) => <ActiveTag active={active} /> },
    {
      title: 'Aksi',
      render: (_, m) => (
        <Space>
          <Button size="small" onClick={() => setReceiving(m)}>Barang masuk</Button>
          <Button size="small" onClick={() => navigate(`/obat/${m.id}`)}>Kartu stok</Button>
          <Button size="small" onClick={() => setEditing(m)}>Ubah</Button>
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Obat dan Stok"
        description="Daftar obat berkode KFA beserta stoknya."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>Tambah obat</Button>}
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <StockAlerts selected={filter.stock} onSelect={(stock) => change({ stock: filter.stock === stock ? '' : stock })} />
      <Card>
        <div className="filter-bar">
          <SearchInput
            placeholder="Nama atau kode KFA"
            label="Cari obat"
            value={filter.search}
            onChange={(event) => change({ search: event.target.value })}
          />
          <Segmented options={KINDS} value={filter.kind} onChange={(kind) => change({ kind })} />
          <Select aria-label="Keadaan stok" options={STOCK_OPTIONS} value={filter.stock} onChange={(stock) => change({ stock })} style={{ width: 190 }} />
        </div>
        <DataTable
          query={list}
          columns={columns}
          emptyText={filtered ? 'Tidak ada yang cocok' : 'Belum ada obat'}
          pagination={{
            current: filter.page,
            pageSize: filter.pageSize,
            onChange: (page, pageSize) => change({ page, pageSize }),
          }}
        />
      </Card>
      {editing && <MedicineForm medicine={editing} onClose={() => setEditing(null)} />}
      {receiving && <ReceiveForm medicine={receiving} onClose={() => setReceiving(null)} />}
    </>
  )
}

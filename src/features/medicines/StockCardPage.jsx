import { InboxOutlined, PrinterOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button, Card, Skeleton, Space, Table, Tag } from 'antd'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { api } from '../../api/client'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { DEFAULT_PAGE_SIZE } from '../../components/pagination'
import { formatDate, formatDateTime, formatNumber } from '../../lib/format'
import Letterhead from '../clinic/Letterhead'
import { periodParams } from '../satusehat/api'
import PeriodFilter from '../satusehat/PeriodFilter'
import BatchForm from './BatchForm'
import ReceiveForm from './ReceiveForm'
import { BATCH_STATUS, MOVEMENTS } from './stock'

const MOVEMENT_COLUMNS = [
  { title: 'Waktu', dataIndex: 'createdAt', render: formatDateTime },
  {
    title: 'Keterangan',
    render: (_, m) => (
      <>
        <strong>{MOVEMENTS[m.kind]}</strong>
        {m.medicalRecordNumber && ` No. RM ${m.medicalRecordNumber}`}
        {m.note && <div>{m.note}</div>}
      </>
    ),
  },
  { title: 'Batch', dataIndex: 'batchNumber', render: (number) => number || '–' },
  { title: 'Masuk', align: 'right', render: (_, { delta }) => (delta > 0 ? formatNumber(delta) : '') },
  { title: 'Keluar', align: 'right', render: (_, { delta }) => (delta < 0 ? formatNumber(-delta) : '') },
  { title: 'Sisa', dataIndex: 'balance', align: 'right', render: (balance) => <strong>{formatNumber(balance)}</strong> },
  { title: 'Petugas', dataIndex: 'userName', render: (name) => name || '–' },
]

// Batch yang masih ada dan riwayat keluar masuk satu obat.
export default function StockCardPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [{ period, page, pageSize }, setFilter] = useState({ period: [], page: 1, pageSize: DEFAULT_PAGE_SIZE })
  const [receiving, setReceiving] = useState(false)
  const [adjusting, setAdjusting] = useState(null)
  const params = { ...periodParams(period), page, pageSize }
  const query = useQuery({
    queryKey: ['medicines', 'stock-card', id, params],
    queryFn: () => api.get(`/medicines/${id}/stock-card?${new URLSearchParams(params)}`),
    placeholderData: (previous) => previous,
  })
  const { data, error, refetch } = query
  if (!data) return error ? <ErrorAlert error={error} onRetry={refetch} /> : <Skeleton active />
  const { medicine, batches } = data

  const batchColumns = [
    { title: 'Nomor batch', dataIndex: 'batchNumber', render: (number) => <strong>{number || '–'}</strong> },
    {
      title: 'Kedaluwarsa',
      render: (_, { expiresOn, status }) => (
        <>
          {expiresOn && formatDate(expiresOn)}{' '}
          {BATCH_STATUS[status] && <Tag color={BATCH_STATUS[status].color}>{BATCH_STATUS[status].label}</Tag>}
        </>
      ),
    },
    { title: 'Jumlah', dataIndex: 'quantity', align: 'right', render: (quantity) => `${formatNumber(quantity)} ${medicine.unit}` },
    {
      title: 'Aksi', className: 'no-print',
      render: (_, batch) => <Button size="small" onClick={() => setAdjusting(batch)}>Sesuaikan</Button>,
    },
  ]

  return (
    <>
      <PageHeader
        title="Kartu Stok"
        description={medicine.name}
        actions={
          <Space wrap>
            <Button onClick={() => navigate('/obat')}>Kembali</Button>
            <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Cetak</Button>
            <Button type="primary" icon={<InboxOutlined />} onClick={() => setReceiving(true)}>Barang masuk</Button>
          </Space>
        }
      />
      <div className="print-only">
        <Letterhead />
        <h2>Kartu Stok {medicine.name}</h2>
        <p>Kode KFA {medicine.kfaCode}. Dicetak {formatDateTime(query.dataUpdatedAt)}.</p>
      </div>
      <ErrorAlert error={error} onRetry={refetch} />
      <Card
        title={`Stok di rak: ${formatNumber(medicine.stock)} ${medicine.unit}`}
        extra={medicine.minStock > 0 && `Stok minimal ${formatNumber(medicine.minStock)} ${medicine.unit}`}
        style={{ marginBottom: 8 }}
      >
        <Table
          rowKey="id" columns={batchColumns} dataSource={batches} pagination={false} scroll={{ x: 'max-content' }}
          locale={{ emptyText: 'Stok kosong' }}
        />
      </Card>
      <Card title="Riwayat keluar masuk">
        <div className="filter-bar no-print">
          <PeriodFilter dateOnly value={period} onChange={(value) => setFilter({ period: value, page: 1, pageSize })} />
        </div>
        <DataTable
          query={query}
          columns={MOVEMENT_COLUMNS}
          emptyText="Tidak ada pergerakan stok"
          pagination={{ current: page, pageSize, onChange: (next, size) => setFilter({ period, page: next, pageSize: size }) }}
        />
      </Card>
      {receiving && <ReceiveForm medicine={medicine} onClose={() => setReceiving(false)} />}
      {adjusting && <BatchForm medicine={medicine} batch={adjusting} onClose={() => setAdjusting(null)} />}
    </>
  )
}

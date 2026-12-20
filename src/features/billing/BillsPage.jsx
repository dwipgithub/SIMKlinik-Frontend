import { Button, Card, Space, Tag, Typography } from 'antd'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { overdue, useWorkList } from '../../components/useWorkList'
import WorkFilter from '../../components/WorkFilter'
import { formatDate, formatRupiah } from '../../lib/format'
import Reminder from '../reminders/Reminder'
import { useCurrentShift } from '../shifts/api'
import OpenShiftForm from '../shifts/OpenShiftForm'
import ShiftBar from '../shifts/ShiftBar'
import { PAYMENT_TYPES } from '../visits/api'
import { bills, PAYMENT_METHODS } from './api'
import InsuranceStatus from './InsuranceStatus'
import PaymentForm from './PaymentForm'

const STATUSES = [{ value: '', label: 'Semua' }, { value: 'unpaid', label: 'Belum dibayar' }, { value: 'paid', label: 'Lunas' }]

export default function BillsPage() {
  const navigate = useNavigate()
  // Tanggalnya bisa diperlebar atau dikosongkan untuk mencari kuitansi lama.
  const [params] = useSearchParams() // ?tertinggal dari pengingat di Beranda
  const work = useWorkList(bills, undefined, { daily: true, status: '', initial: params.has('tertinggal') ? overdue('unpaid') : undefined })
  const { data: current, ...shift } = useCurrentShift()
  const [opening, setOpening] = useState(null) // { bill }: shift dibuka dulu, lalu lanjut membayar
  const [paying, setPaying] = useState(null)
  const [claim, setClaim] = useState(null)

  const columns = [
    {
      title: 'Pasien',
      render: (_, b) => (
        <>
          <strong>{b.patientName}</strong>
          <br />
          <Typography.Text type="secondary">{b.medicalRecordNumber}</Typography.Text>
        </>
      ),
    },
    {
      title: 'Poli',
      render: (_, b) => (
        <>
          {b.unitName}
          <br />
          <Typography.Text type="secondary">{b.practitionerName}</Typography.Text>
        </>
      ),
    },
    { title: 'Tanggal', dataIndex: 'visitDate', render: formatDate },
    { title: 'Penjamin', dataIndex: 'paymentType', render: (type) => PAYMENT_TYPES[type] },
    {
      title: 'Status',
      render: (_, b) =>
        b.invoiceId ? <Tag color="green">Lunas, {PAYMENT_METHODS[b.method]}</Tag> : <Tag color="gold">Belum dibayar</Tag>,
    },
    { title: 'Total', align: 'right', render: (_, b) => (b.invoiceId ? formatRupiah(b.total) : '–') },
    {
      title: 'Aksi',
      render: (_, b) =>
        b.invoiceId ? (
          <Space>
            <Button size="small" onClick={() => navigate(`/kasir/kuitansi/${b.invoiceId}`)}>Kuitansi</Button>
            {['bpjs', 'asuransi'].includes(b.method) && <Button size="small" onClick={() => setClaim(b)}>Status klaim</Button>}
          </Space>
        ) : (
          <Button size="small" type="primary" disabled={!current} onClick={() => (current?.shift ? setPaying(b) : setOpening({ bill: b }))}>Bayar</Button>
        ),
    },
  ]

  return (
    <>
      <PageHeader title="Kasir" description="Kunjungan yang sudah selesai diperiksa dan siap dibayar." />
      {current && <ShiftBar shift={current.shift} onOpen={() => setOpening({})} />}
      {work.filter.status !== 'unpaid' && <Reminder kind="bills" onSelect={() => work.change(overdue('unpaid'))} />}
      <ErrorAlert error={shift.error} onRetry={shift.refetch} />
      <ErrorAlert error={work.list.error} onRetry={work.list.refetch} />
      <Card>
        <WorkFilter work={work} statuses={STATUSES} />
        <DataTable
          query={work.list}
          columns={columns}
          emptyText={work.filter.search || work.filter.status ? 'Tidak ada yang cocok' : 'Belum ada kunjungan selesai'}
          pagination={work.pagination}
        />
      </Card>
      {opening && (
        <OpenShiftForm cashLeft={current.cashLeft} onClose={() => setOpening(null)} onOpened={() => setPaying(opening.bill ?? null)} />
      )}
      {paying && <PaymentForm bill={paying} onClose={() => setPaying(null)} />}
      {claim && <InsuranceStatus bill={claim} onClose={() => setClaim(null)} />}
    </>
  )
}

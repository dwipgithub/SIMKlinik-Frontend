import { PrinterOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Button, Card, Col, Empty, Progress, Row, Skeleton, Statistic } from 'antd'
import { useState } from 'react'
import { api } from '../../api/client'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { formatDate, formatNumber, formatRupiah } from '../../lib/format'
import { PAYMENT_METHODS } from '../billing/api'
import { PAYMENT_TYPES } from '../visits/api'
import { reportDates, thisMonth } from './period'
import ReportPeriod from './ReportPeriod'

// Daftar dengan batang pembanding terhadap nilai terbesar.
function Ranking({ title, items, format = formatNumber }) {
  const max = Math.max(...items.map(({ total }) => total), 1)
  return (
    <Card title={title} style={{ height: '100%' }}>
      {items.length === 0 && <Empty description="Belum ada data" />}
      {items.map(({ name, total }) => (
        <div key={name} style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
            <span>{name}</span><strong>{format(total)}</strong>
          </div>
          <Progress percent={(total / max) * 100} showInfo={false} size="small" strokeColor="#2b5797" aria-hidden />
        </div>
      ))}
    </Card>
  )
}

export default function ReportsPage() {
  const [range, setRange] = useState(thisMonth)
  const { from, to } = reportDates(range)
  const { data, error, refetch } = useQuery({
    queryKey: ['reports', from, to],
    queryFn: () => api.get(`/reports?${new URLSearchParams({ from, to })}`),
    placeholderData: (previous) => previous,
  })

  const summary = data && [
    ['Kunjungan selesai', data.visits, formatNumber],
    ['Pasien', data.patients, formatNumber],
    ['Pasien baru', data.newPatients, formatNumber],
    ['Pendapatan', data.revenue, formatRupiah],
  ]

  return (
    <>
      <PageHeader
        title="Ringkasan Laporan"
        description="Ringkasan kunjungan, penyakit terbanyak, dan pendapatan."
        actions={<Button icon={<PrinterOutlined />} onClick={() => window.print()}>Cetak</Button>}
      />
      <div className="filter-bar no-print"><ReportPeriod value={range} onChange={setRange} /></div>
      <ErrorAlert error={error} onRetry={refetch} />
      {!data && !error && <Skeleton active />}
      {data && (
        <>
          <p>Periode {formatDate(data.from)} sampai {formatDate(data.to)}</p>
          <Row gutter={[8, 8]}>
            {summary.map(([title, value, format]) => (
              <Col key={title} xs={12} lg={6}>
                <Card><Statistic title={title} value={value} formatter={format} styles={{ content: { fontWeight: 700 } }} /></Card>
              </Col>
            ))}
            <Col xs={24} lg={12}><Ranking title="Kunjungan per poli" items={data.byUnit} /></Col>
            <Col xs={24} lg={12}>
              <Ranking title="10 diagnosis terbanyak" items={data.topDiagnoses.map((d) => ({ ...d, name: `${d.code} ${d.name}` }))} />
            </Col>
            <Col xs={24} lg={12}>
              <Ranking title="Penjamin" items={data.byPayment.map((p) => ({ ...p, name: PAYMENT_TYPES[p.name] }))} />
            </Col>
            <Col xs={24} lg={12}>
              <Ranking
                title="Pendapatan per cara bayar"
                format={formatRupiah}
                items={data.revenueByMethod.map((r) => ({ ...r, name: `${PAYMENT_METHODS[r.name]} (${r.invoices} kuitansi)` }))}
              />
            </Col>
          </Row>
        </>
      )}
    </>
  )
}

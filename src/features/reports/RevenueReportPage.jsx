import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons'
import { Button, Card, Segmented, Select, Space, Table, Tag, Typography } from 'antd'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { formatDate, formatDateTime, formatNumber, formatRupiah } from '../../lib/format'
import { PAYMENT_METHODS } from '../billing/api'
import Letterhead from '../clinic/Letterhead'
import { useOptions } from '../visits/api'
import ReportPeriod from './ReportPeriod'
import SummaryRow from './SummaryRow'
import { useReport } from './useReport'

const METHOD_OPTIONS = Object.entries(PAYMENT_METHODS).map(([value, label]) => ({ value, label }))
const rupiah = (title, dataIndex) => ({ title, dataIndex, align: 'right', render: formatRupiah })

// Tiga cara melihat pendapatan yang sama. Rekap ditampilkan semua, rincian kuitansi dibagi per halaman.
const VIEWS = {
  daily: {
    label: 'Per hari',
    columns: [
      { title: 'Tanggal', dataIndex: 'date', render: formatDate },
      { title: 'Kuitansi', dataIndex: 'invoices', align: 'right', render: formatNumber },
      rupiah('Layanan', 'services'), rupiah('Obat', 'medicines'), rupiah('Total', 'total'),
    ],
  },
  items: {
    label: 'Per layanan dan obat',
    columns: [
      { title: 'Nama', dataIndex: 'name', render: (name, { isMedicine }) => <><strong>{name}</strong> {isMedicine && <Tag color="green">Obat</Tag>}</> },
      { title: 'Jumlah', dataIndex: 'quantity', align: 'right', render: formatNumber },
      rupiah('Total', 'total'),
    ],
  },
  invoices: {
    label: 'Rincian kuitansi',
    columns: [
      { title: 'No.', dataIndex: 'id' },
      { title: 'Waktu bayar', dataIndex: 'paidAt', render: formatDateTime },
      {
        title: 'Pasien',
        render: (_, i) => <><strong>{i.patientName}</strong><br /><Typography.Text type="secondary">{i.medicalRecordNumber}</Typography.Text></>,
      },
      {
        title: 'Poli',
        render: (_, i) => <>{i.unitName}<br /><Typography.Text type="secondary">{i.practitionerName}</Typography.Text></>,
      },
      { title: 'Cara bayar', dataIndex: 'method', render: (method) => PAYMENT_METHODS[method] },
      { title: 'Kasir', dataIndex: 'cashierName' },
      rupiah('Total', 'total'),
    ],
  },
}
const VIEW_OPTIONS = Object.entries(VIEWS).map(([value, { label }]) => ({ value, label }))

// Pendapatan menurut tanggal bayar. Kuitansi yang dibatalkan tidak dihitung.
export default function RevenueReportPage() {
  const { data: options } = useOptions()
  const { list, filter, change, pagination, download } = useReport('revenue', { view: 'daily' })
  const { columns } = VIEWS[filter.view]
  const isDetail = filter.view === 'invoices'
  const summary = list.data?.summary
  const [from, to] = filter.period

  return (
    <>
      <PageHeader
        title="Laporan Pendapatan"
        description="Menurut tanggal bayar. Kuitansi yang dibatalkan tidak dihitung."
        actions={
          <Space wrap>
            <Button icon={<DownloadOutlined />} href={download} disabled={!list.data?.total}>Unduh Excel (CSV)</Button>
            {!isDetail && <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Cetak</Button>}
          </Space>
        }
      />
      <div className="filter-bar no-print">
        <ReportPeriod value={filter.period} onChange={(period) => change({ period })} />
        <Select
          allowClear placeholder="Semua poli" aria-label="Poli" options={options?.units.map(({ id, name }) => ({ value: id, label: name }))}
          value={filter.unitId} onChange={(unitId) => change({ unitId })} style={{ width: 170 }}
        />
        <Select
          allowClear placeholder="Semua cara bayar" aria-label="Cara bayar" options={METHOD_OPTIONS}
          value={filter.method} onChange={(method) => change({ method })} style={{ width: 170 }}
        />
      </div>
      <div className="print-only">
        <Letterhead />
        <h2>Laporan Pendapatan</h2>
        <p>
          Periode {formatDate(from)} sampai {formatDate(to)}
          {filter.unitId && `, ${options?.units.find(({ id }) => id === filter.unitId)?.name}`}
          {filter.method && `, ${PAYMENT_METHODS[filter.method]}`}
        </p>
      </div>
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      {summary && (
        <>
          <SummaryRow
            items={[
              ['Pendapatan', summary.total, formatRupiah],
              ['Kuitansi', summary.invoices, formatNumber],
              ['Rata-rata per kuitansi', summary.invoices ? Math.round(summary.total / summary.invoices) : 0, formatRupiah],
            ]}
          />
          {summary.byMethod.length > 0 && (
            <p className="method-totals">
              {summary.byMethod.map(({ name, total }) => <span key={name}>{PAYMENT_METHODS[name]} <strong>{formatRupiah(total)}</strong></span>)}
            </p>
          )}
        </>
      )}
      <Card>
        <div className="filter-bar no-print">
          <div style={{ maxWidth: '100%', overflowX: 'auto' }}>
            <Segmented options={VIEW_OPTIONS} value={filter.view} onChange={(view) => change({ view })} />
          </div>
        </div>
        <DataTable
          key={filter.view}
          query={list.isPlaceholderData ? { isPending: true } : list}
          columns={columns}
          emptyText="Belum ada pendapatan pada periode ini"
          pagination={isDetail ? pagination : false}
          summary={() => summary && list.data.items.length > 0 && !isDetail && (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={columns.length - 1}><strong>Total</strong></Table.Summary.Cell>
              <Table.Summary.Cell index={1} align="right"><strong>{formatRupiah(summary.total)}</strong></Table.Summary.Cell>
            </Table.Summary.Row>
          )}
        />
      </Card>
    </>
  )
}

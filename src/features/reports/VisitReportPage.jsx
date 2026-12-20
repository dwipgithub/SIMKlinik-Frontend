import { DownloadOutlined } from '@ant-design/icons'
import { Button, Card, Select, Tag, Typography } from 'antd'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { formatAge, formatDate, formatNumber } from '../../lib/format'
import { PAYMENT_TYPES, SERVICE_TYPES, useOptions, VISIT_STATUS } from '../visits/api'
import ReportPeriod from './ReportPeriod'
import SummaryRow from './SummaryRow'
import { useReport } from './useReport'

const GENDERS = { male: 'Laki-laki', female: 'Perempuan' }
const PAYMENT_OPTIONS = Object.entries(PAYMENT_TYPES).map(([value, label]) => ({ value, label }))
const STATUS_OPTIONS = [{ value: '', label: 'Semua status' }, ...Object.entries(VISIT_STATUS).map(([value, { label }]) => ({ value, label }))]

const COLUMNS = [
  { title: 'Tanggal', dataIndex: 'visitDate', render: formatDate },
  { title: 'No.', dataIndex: 'queueNumber', align: 'right' },
  {
    title: 'Pasien',
    render: (_, v) => (
      <>
        <strong>{v.patientName}</strong> {v.isNew && <Tag color="blue">Baru</Tag>}
        <br />
        <Typography.Text type="secondary">
          {v.medicalRecordNumber} · {GENDERS[v.gender]} · {formatAge(v.birthDate, v.visitDate)}
        </Typography.Text>
      </>
    ),
  },
  {
    title: 'Poli',
    render: (_, v) => (
      <>
        {v.unitName} {v.serviceType !== 'general' && <Tag color="purple">{SERVICE_TYPES[v.serviceType]}</Tag>}
        <br />
        <Typography.Text type="secondary">{v.practitionerName}</Typography.Text>
      </>
    ),
  },
  { title: 'Penjamin', dataIndex: 'paymentType', render: (type) => PAYMENT_TYPES[type] },
  { title: 'Status', dataIndex: 'status', render: (status) => <Tag color={VISIT_STATUS[status].color}>{VISIT_STATUS[status].label}</Tag> },
]

// Daftar kunjungan per periode. Diagnosis sengaja tidak ditampilkan karena termasuk isi rekam medis.
export default function VisitReportPage() {
  const { data: options } = useOptions()
  const { list, filter, change, pagination, download } = useReport('visits', { status: 'finished' })
  const toOptions = (items) => items?.map(({ id, name }) => ({ value: id, label: name }))
  const summary = list.data?.summary

  return (
    <>
      <PageHeader
        title="Laporan Kunjungan"
        description="Rincian kunjungan pasien per periode dan poli."
        actions={<Button icon={<DownloadOutlined />} href={download} disabled={!list.data?.total}>Unduh Excel (CSV)</Button>}
      />
      <div className="filter-bar">
        <ReportPeriod value={filter.period} onChange={(period) => change({ period })} />
        <Select
          allowClear placeholder="Semua poli" aria-label="Poli" options={toOptions(options?.units)}
          value={filter.unitId} onChange={(unitId) => change({ unitId })} style={{ width: 170 }}
        />
        <Select
          allowClear showSearch={{ optionFilterProp: 'label' }} placeholder="Semua dokter" aria-label="Dokter"
          options={toOptions(options?.practitioners)}
          value={filter.practitionerId} onChange={(practitionerId) => change({ practitionerId })} style={{ width: 190 }}
        />
        <Select
          allowClear placeholder="Semua penjamin" aria-label="Penjamin" options={PAYMENT_OPTIONS}
          value={filter.payment} onChange={(payment) => change({ payment })} style={{ width: 150 }}
        />
        <Select aria-label="Status" options={STATUS_OPTIONS} value={filter.status} onChange={(status) => change({ status })} style={{ width: 140 }} />
      </div>
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      {summary && (
        <SummaryRow
          items={[
            ['Kunjungan', summary.visits, formatNumber],
            ['Pasien', summary.patients, formatNumber],
            ['Kunjungan pasien baru', summary.newPatients, formatNumber],
            ['Laki-laki / perempuan', null, () => `${formatNumber(summary.male)} / ${formatNumber(summary.female)}`],
          ]}
        />
      )}
      <Card><DataTable query={list} columns={COLUMNS} emptyText="Tidak ada kunjungan pada periode ini" pagination={pagination} /></Card>
    </>
  )
}

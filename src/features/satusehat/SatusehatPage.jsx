import { ApiOutlined, RedoOutlined } from '@ant-design/icons'
import { App, Button, Card, Segmented, Select, Space, Tag, Typography } from 'antd'
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import { DEFAULT_PAGE_SIZE } from '../../components/pagination'
import PageHeader from '../../components/PageHeader'
import { formatDateTime, formatNumber } from '../../lib/format'
import { periodFrom, useJobs, useRetryFailed, useRetryJob, useSummary, useTestConnection } from './api'
import JobDetailDrawer from './JobDetailDrawer'
import PeriodFilter from './PeriodFilter'
import { resourceLabel } from './resources'
import ResourceTiles from './ResourceTiles'
import SetupNotice from './SetupNotice'
import { environmentOf, STATUS } from './status'
import SummaryCards from './SummaryCards'

const FILTERS = [
  { value: '', label: 'Semua' },
  ...Object.entries(STATUS).filter(([value]) => value !== 'none').map(([value, { label }]) => ({ value, label })),
]

export default function SatusehatPage() {
  const { message, modal } = App.useApp()
  const [params] = useSearchParams() // saringan awal, misalnya dari kotak jenis data di Beranda
  const [filter, setFilter] = useState(() => ({
    status: '', resource: params.get('resource') ?? '', period: periodFrom(params), page: 1, pageSize: DEFAULT_PAGE_SIZE,
  }))
  const listRef = useRef(null)
  const [selected, setSelected] = useState(null)
  const summary = useSummary(filter.period)
  const jobs = useJobs(filter)
  const environment = summary.data?.configured && environmentOf(summary.data.baseUrl)
  const retry = useRetryJob()
  const testConnection = useTestConnection()
  const retryFailed = useRetryFailed()
  const failedCount = (summary.data?.resources ?? [])
    .filter(({ resourceType }) => !filter.resource || resourceType === filter.resource)
    .reduce((total, { counts }) => total + counts.failed, 0)

  const notify = (text) => ({
    onSuccess: () => message.success(text),
    onError: (error) => message.error(error.message),
  })

  const confirmRetryFailed = () =>
    modal.confirm({
      title: `Kirim ulang ${formatNumber(failedCount)} data yang gagal?`,
      content: 'Cocok setelah gangguan internet atau server. Data yang ditolak karena isinya salah akan gagal lagi, jadi perbaiki dulu datanya.',
      okText: 'Kirim ulang semua',
      cancelText: 'Batal',
      onOk: () =>
        retryFailed.mutateAsync({ period: filter.period, resource: filter.resource }).then(
          ({ retried, skipped }) => {
            if (retried > 0) message.success(`${formatNumber(retried)} data masuk kembali ke antrean.`)
            if (skipped > 0) message.info(`${formatNumber(skipped)} data dilewati karena sudah ada versi yang lebih baru.`)
          },
          (error) => message.error(error.message),
        ),
    })

  const selectResource = (resource) => {
    setFilter({ ...filter, resource: filter.resource === resource ? '' : resource, page: 1 })
    if (filter.resource !== resource) listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  // Jenis yang sedang dipilih tetap ada di daftar walaupun tidak punya data pada periode ini.
  const resourceTypes = new Set([...(summary.data?.resources ?? []).map(({ resourceType }) => resourceType), filter.resource].filter(Boolean))
  const resourceOptions = [...resourceTypes].sort().map((type) => ({ value: type, label: `${type} – ${resourceLabel(type)}` }))

  const columns = [
    {
      title: 'Data',
      render: (_, job) => (
        <>
          <strong>{job.resourceType}</strong>
          <br />
          <Typography.Text type="secondary">{resourceLabel(job.resourceType)} · ID lokal {job.localId}</Typography.Text>
        </>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status, job) => (
        <>
          <Tag color={STATUS[status].color}>{STATUS[status].label}</Tag>
          {status !== 'sent' && job.lastError && (
            <Typography.Paragraph type="secondary" ellipsis={{ rows: 2 }} style={{ maxWidth: 340, margin: '6px 0 0' }}>
              {job.lastError}
            </Typography.Paragraph>
          )}
        </>
      ),
    },
    { title: 'ID SATUSEHAT', dataIndex: 'satusehatId', render: (id) => id || '–' },
    { title: 'Percobaan', dataIndex: 'attempts', align: 'right' },
    { title: 'Dibuat', dataIndex: 'createdAt', render: formatDateTime },
    {
      title: 'Aksi',
      fixed: 'right',
      render: (_, job) => (
        <Space>
          <Button size="small" onClick={() => setSelected(job)}>Detail</Button>
          {job.status === 'failed' && (
            <Button
              size="small"
              type="primary"
              icon={<RedoOutlined />}
              loading={retry.isPending && retry.variables === job.id}
              onClick={() => retry.mutate(job.id, notify('Data masuk kembali ke antrean.'))}
            >
              Kirim ulang
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={
          <>
            SATUSEHAT{' '}
            {environment && <Tag color={environment.color} style={{ verticalAlign: 'middle' }}>{environment.label}</Tag>}
          </>
        }
        description="Pantau pengiriman data klinik ke platform SATUSEHAT."
        actions={
          <Button
            icon={<ApiOutlined />}
            disabled={!summary.data?.configured}
            loading={testConnection.isPending}
            onClick={() => testConnection.mutate(undefined, notify('Terhubung dengan SATUSEHAT.'))}
          >
            Uji koneksi
          </Button>
        }
      />
      <ErrorAlert error={summary.error ?? jobs.error} onRetry={jobs.refetch} />
      {summary.data?.configured === false && <SetupNotice />}
      <div className="filter-bar">
        <span>Periode data dibuat</span>
        <PeriodFilter value={filter.period} onChange={(period) => setFilter({ ...filter, period, page: 1 })} />
      </div>
      <SummaryCards counts={summary.data?.counts} loading={summary.isPending} />
      <ResourceTiles resources={summary.data?.resources} selected={filter.resource} onSelect={selectResource} />
      <Card
        title="Daftar pengiriman"
        ref={listRef}
        extra={failedCount > 0 && (
          <Button icon={<RedoOutlined />} onClick={confirmRetryFailed}>Kirim ulang semua yang gagal ({formatNumber(failedCount)})</Button>
        )}
      >
        <div className="filter-bar">
          <div style={{ overflowX: 'auto', maxWidth: '100%' }}>
            <Segmented
              options={FILTERS}
              value={filter.status}
              onChange={(status) => setFilter({ ...filter, status, page: 1 })}
            />
          </div>
          <Select
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            aria-label="Jenis data"
            placeholder="Semua jenis data"
            options={resourceOptions}
            value={filter.resource || undefined}
            onChange={(resource = '') => setFilter({ ...filter, resource, page: 1 })}
            style={{ width: 300, maxWidth: '100%' }}
          />
        </div>
        <DataTable
          query={jobs}
          columns={columns}
          emptyText={filter.period.some(Boolean) || filter.status || filter.resource ? 'Tidak ada pengiriman yang cocok' : 'Belum ada pengiriman'}
          pagination={{
            current: filter.page,
            pageSize: filter.pageSize,
            onChange: (page, pageSize) => setFilter({ ...filter, page, pageSize }),
          }}
        />
      </Card>
      <JobDetailDrawer job={selected} onClose={() => setSelected(null)} />
    </>
  )
}

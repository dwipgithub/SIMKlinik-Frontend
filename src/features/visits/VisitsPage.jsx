import { PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Checkbox, Popconfirm, Select, Space, Tag, Typography } from 'antd'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { overdue, useWorkList } from '../../components/useWorkList'
import WorkFilter from '../../components/WorkFilter'
import { can } from '../../lib/access'
import { formatAge, formatDate } from '../../lib/format'
import Reminder from '../reminders/Reminder'
import SyncCell from '../satusehat/SyncCell'
import { PAYMENT_TYPES, SERVICE_TYPES, useOptions, VISIT_STATUS, visits } from './api'
import VisitForm from './VisitForm'

export default function VisitsPage({ user }) {
  const { message } = App.useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams() // ?tertinggal dari pengingat di Beranda
  const [unit, setUnit] = useState(null)
  const [mineOnly, setMineOnly] = useState(user.role === 'dokter' && Boolean(user.practitionerId))
  const [registering, setRegistering] = useState(false)
  const work = useWorkList(
    visits,
    { ...(unit && { unitId: unit }), ...(mineOnly && { practitionerId: user.practitionerId }) },
    { daily: true, pageSize: 50, initial: params.has('tertinggal') ? overdue('open') : undefined },
  )
  const { list, filter } = work
  const [from, to] = filter.period
  const isOneDay = from && to && from.isSame(to, 'day')
  const { data: options } = useOptions()
  const cancel = visits.useAction('cancel')
  const sync = visits.useAction('sync')

  const noMatch = mineOnly ? 'Tidak ada yang cocok di antara pasien Anda' : 'Tidak ada yang cocok'
  const emptyText = filter.search || filter.status ? noMatch : 'Belum ada kunjungan'
  const canRegister = can(user, 'registration')
  const canExamine = can(user, 'exam')

  const columns = [
    { title: 'No.', dataIndex: 'queueNumber', render: (number) => <strong style={{ fontSize: 18 }}>{number}</strong> },
    {
      title: 'Pasien',
      render: (_, v) => (
        <>
          <strong>{v.patientName}</strong>
          <br />
          <Typography.Text type="secondary">{v.medicalRecordNumber} · {formatAge(v.birthDate)}</Typography.Text>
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
    !isOneDay && { title: 'Tanggal', dataIndex: 'visitDate', render: formatDate },
    { title: 'Keluhan', dataIndex: 'complaint', render: (text) => text || '–' },
    { title: 'Pembayaran', dataIndex: 'paymentType', render: (type) => PAYMENT_TYPES[type] },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status) => <Tag color={VISIT_STATUS[status].color}>{VISIT_STATUS[status].label}</Tag>,
    },
    can(user, 'satusehat') && {
      title: 'SATUSEHAT',
      render: (_, v) => (
        <SyncCell
          sync={v.sync}
          loading={sync.isPending && sync.variables === v.id}
          onSync={(callbacks) => sync.mutate(v.id, callbacks)}
        />
      ),
    },
    {
      title: 'Aksi',
      render: (_, v) => (
        <Space>
          {canExamine && v.status !== 'cancelled' && (
            <Button
              size="small"
              type={v.status === 'finished' ? 'default' : 'primary'}
              onClick={() => navigate(`/kunjungan/${v.id}`)}
            >
              {v.status === 'finished' ? 'Lihat' : 'Periksa'}
            </Button>
          )}
          {canRegister && v.status === 'waiting' && (
            <Popconfirm
              title="Batalkan kunjungan ini?"
              okText="Batalkan"
              cancelText="Tidak"
              onConfirm={() =>
                cancel.mutate(v.id, {
                  onSuccess: () => message.success('Kunjungan dibatalkan.'),
                  onError: (error) => message.error(error.message),
                })
              }
            >
              <Button size="small">Batalkan</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ].filter(Boolean)

  return (
    <>
      <PageHeader
        title="Antrean"
        description="Kunjungan pasien hari ini. Ubah tanggalnya untuk melihat hari lain."
        actions={
          canRegister && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setRegistering(true)}>Daftarkan kunjungan</Button>
          )
        }
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      {filter.status !== 'open' && <Reminder kind="visits" onSelect={() => work.change(overdue('open'))} />}
      <Card>
        <WorkFilter work={work}>
          <Select
            aria-label="Status"
            options={[{ value: '', label: 'Semua status' }, { value: 'open', label: 'Belum selesai' }]}
            value={filter.status ?? ''}
            onChange={(status) => work.change({ status })}
            style={{ minWidth: 140 }}
          />
          <Select
            allowClear
            placeholder="Semua poli"
            aria-label="Poli"
            options={options?.units.map(({ id, name }) => ({ value: id, label: name }))}
            value={unit}
            onChange={(value) => {
              setUnit(value ?? null)
              work.change({})
            }}
            style={{ minWidth: 160 }}
          />
          {user.role === 'dokter' && user.practitionerId && (
            <Checkbox
              checked={mineOnly}
              onChange={(event) => {
                setMineOnly(event.target.checked)
                work.change({})
              }}
            >
              Hanya pasien saya
            </Checkbox>
          )}
        </WorkFilter>
        <DataTable
          query={list}
          columns={columns}
          emptyText={emptyText}
          pagination={work.pagination}
        />
      </Card>
      {registering && <VisitForm onClose={() => setRegistering(false)} />}
    </>
  )
}

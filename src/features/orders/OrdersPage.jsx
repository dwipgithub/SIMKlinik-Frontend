import { PrinterOutlined } from '@ant-design/icons'
import { App, Button, Card, Empty, Popconfirm, Skeleton, Space, Tag, Typography } from 'antd'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { useWorkList } from '../../components/useWorkList'
import WorkFilter, { WorkPagination } from '../../components/WorkFilter'
import { formatAge, formatDateTime } from '../../lib/format'
import { findTest, useCatalog } from '../catalog/api'
import { KINDS, ORDER_STATUS, orders } from './api'
import ImageStatus from './ImageStatus'
import ResultForm from './ResultForm'
import ResultList from './ResultList'

const FILTERS = Object.entries(ORDER_STATUS).map(([value, { label }]) => ({ value, label }))

function Orders({ user, kind }) {
  const { message } = App.useApp()
  const navigate = useNavigate()
  const work = useWorkList(orders, { kind }, { status: 'ordered' })
  const { list } = work
  const [editing, setEditing] = useState(null)
  const { data: catalog, error: catalogError } = useCatalog()
  const cancel = orders.useAction('cancel')
  const ready = catalog && list.data

  return (
    <>
      <PageHeader title={KINDS[kind]} description="Permintaan pemeriksaan dari dokter. Yang CITO tampil paling atas." />
      <ErrorAlert error={list.error ?? catalogError} onRetry={list.refetch} />
      <WorkFilter work={work} statuses={FILTERS} />
      {!ready && <Skeleton active />}
      {ready && list.data.items.length === 0 && <Card><Empty description={work.isFiltered ? 'Tidak ada yang cocok' : 'Tidak ada permintaan'} /></Card>}
      {ready && list.data.items.map((order) => {
        const test = findTest(catalog, order.kind, order.testCode)
        return (
          <Card key={order.id} style={{ marginBottom: 8 }}>
            <div className="page-header" style={{ marginBottom: 8, alignItems: 'flex-start' }}>
              <div>
                <strong style={{ fontSize: 17 }}>{test.label}</strong> {order.isUrgent && <Tag color="red">CITO</Tag>}
                <div>{order.patientName}</div>
                <Typography.Text type="secondary">
                  {order.medicalRecordNumber} · {formatAge(order.birthDate)} · {order.practitionerName}
                </Typography.Text>
              </div>
              <Typography.Text type="secondary">{formatDateTime(order.orderedAt)}</Typography.Text>
            </div>
            {order.note && <p>Catatan: {order.note}</p>}
            <ImageStatus order={order} canCheck />
            {order.status === 'completed' && <ResultList order={order} test={test} />}
            {order.status !== 'cancelled' && (
              <Space>
                <Button type={order.status === 'ordered' ? 'primary' : 'default'} onClick={() => setEditing(order)}>
                  {order.status === 'ordered' ? 'Isi hasil' : 'Koreksi hasil'}
                </Button>
                {order.status === 'completed' && order.kind === 'laboratory' && (
                  <Button icon={<PrinterOutlined />} onClick={() => navigate(`/hasil-lab/${order.visitId}`)}>Cetak hasil</Button>
                )}
                {order.status === 'ordered' && (
                  <Popconfirm
                    title="Batalkan permintaan ini?"
                    okText="Batalkan"
                    cancelText="Tidak"
                    onConfirm={() => cancel.mutate(order.id, { onError: (error) => message.error(error.message) })}
                  >
                    <Button>Batalkan</Button>
                  </Popconfirm>
                )}
              </Space>
            )}
          </Card>
        )
      })}
      <WorkPagination work={work} />
      {editing && (
        <ResultForm
          order={editing}
          test={findTest(catalog, editing.kind, editing.testCode)}
          user={user}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

// Daftar kerja petugas lab atau radiologi. Jenisnya mengikuti alamat halaman.
export default function OrdersPage({ user }) {
  const kind = useLocation().pathname === '/radiologi' ? 'radiology' : 'laboratory'
  return <Orders key={kind} user={user} kind={kind} />
}

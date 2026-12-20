import { PrinterOutlined, StopOutlined } from '@ant-design/icons'
import { PillIcon } from '../../components/icons'
import { App, Button, Card, Empty, Form, Input, Select, Skeleton, Space, Tag, Typography } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { createResource } from '../../api/resource'
import ErrorAlert from '../../components/ErrorAlert'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import PageHeader from '../../components/PageHeader'
import { useWorkList } from '../../components/useWorkList'
import WorkFilter, { WorkPagination } from '../../components/WorkFilter'
import { formatAge, formatDateTime, formatNumber } from '../../lib/format'
import { describeBatch } from '../medicines/stock'
import { useOptions } from '../visits/api'
import { describeDosage } from './dosage'

const prescriptions = createResource('prescriptions')

const FILTERS = [
  { value: 'ordered', label: 'Menunggu' },
  { value: 'dispensed', label: 'Diserahkan' },
  { value: 'cancelled', label: 'Dibatalkan' },
]

function DispenseForm({ prescription, user, onClose }) {
  const { message } = App.useApp()
  const options = useOptions()
  const save = prescriptions.useSubmit('dispense')
  const practitioners = options.data?.practitioners.map(({ id, name }) => ({ value: id, label: name }))

  return (
    <FormModal
      icon={<PillIcon />}
      title="Serahkan obat"
      description={`Kepada ${prescription.patientName}`}
      okText="Serahkan obat"
      initialValues={{ practitionerId: user.practitionerId ?? undefined }}
      save={save}
      onClose={onClose}
      onSubmit={(values) =>
        save.mutate({ id: prescription.id, ...values }, {
          onSuccess: () => {
            message.success('Obat diserahkan dan stok dikurangi.')
            onClose()
          },
        })
      }
    >
      <FormSection>
        <Form.Item
          name="practitionerId"
          label="Petugas yang menyerahkan"
          rules={[{ required: true, message: 'Pilih petugas' }]}
          extra="Tercatat di SATUSEHAT sebagai pelaksana penyerahan obat."
        >
          <Select options={practitioners} placeholder="Pilih apoteker atau petugas" />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

function CancelForm({ prescription, onClose }) {
  const save = prescriptions.useSubmit('cancel')
  return (
    <FormModal
      icon={<StopOutlined />}
      title="Batalkan resep"
      description={prescription.patientName}
      okText="Batalkan resep"
      cancelText="Kembali"
      save={save}
      onClose={onClose}
      onSubmit={(values) => save.mutate({ id: prescription.id, ...values }, { onSuccess: onClose })}
    >
      <FormSection>
        <Form.Item name="note" label="Alasan" rules={[requiredText('Isi alasan pembatalan')]}>
          <Input maxLength={255} placeholder="Stok kosong, pasien menebus di luar" />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

function PrescriptionCard({ prescription: p, onDispense, onCancel }) {
  const navigate = useNavigate()
  const waiting = p.status === 'ordered'
  return (
    <Card style={{ marginBottom: 8 }}>
      <div className="page-header" style={{ marginBottom: 12, alignItems: 'flex-start' }}>
        <div>
          <strong style={{ fontSize: 17 }}>{p.patientName}</strong>
          <div>
            <Typography.Text type="secondary">
              {p.medicalRecordNumber} · {formatAge(p.birthDate)} · {p.unitName}, {p.practitionerName}
            </Typography.Text>
          </div>
        </div>
        <Typography.Text type="secondary">{formatDateTime(p.completedAt ?? p.orderedAt)}</Typography.Text>
      </div>
      {p.allergies.length > 0 && (
        <p>Alergi: {p.allergies.map((name) => <Tag key={name} color="red">{name}</Tag>)}</p>
      )}
      <ul style={{ paddingLeft: 20 }}>
        {p.items.map((item) => (
          <li key={item.id}>
            <strong>{item.medicineName}</strong>, {item.quantity} {item.unit} – {describeDosage(item)}
            {item.batches.length > 0 && (
              <div className="batch-hint">
                {waiting ? 'Ambil' : 'Diserahkan'}: {item.batches.map((b) => `${formatNumber(b.quantity)} dari ${describeBatch(b)}`).join('; ')}
              </div>
            )}
            {waiting && item.stock < item.quantity && <> <Tag color="orange">Stok tinggal {item.stock}</Tag></>}
          </li>
        ))}
      </ul>
      {p.note && <p>Alasan: {p.note}</p>}
      <Space wrap>
        {waiting && <Button type="primary" onClick={onDispense}>Serahkan obat</Button>}
        <Button icon={<PrinterOutlined />} onClick={() => navigate(`/resep/${p.id}`)}>Cetak resep</Button>
        {waiting && <Button onClick={onCancel}>Batalkan</Button>}
      </Space>
    </Card>
  )
}

export default function PrescriptionsPage({ user }) {
  const work = useWorkList(prescriptions, undefined, { status: 'ordered' })
  const { list } = work
  const [dialog, setDialog] = useState(null) // { Form, prescription }
  const close = () => setDialog(null)

  return (
    <>
      <PageHeader title="Resep" description="Resep masuk otomatis setelah dokter menyelesaikan kunjungan." />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <WorkFilter work={work} statuses={FILTERS} />
      {list.isPending && <Skeleton active />}
      {list.data?.items.length === 0 && <Card><Empty description={work.isFiltered ? 'Tidak ada yang cocok' : 'Tidak ada resep'} /></Card>}
      {list.data?.items.map((prescription) => (
        <PrescriptionCard
          key={prescription.id}
          prescription={prescription}
          onDispense={() => setDialog({ Form: DispenseForm, prescription })}
          onCancel={() => setDialog({ Form: CancelForm, prescription })}
        />
      ))}
      <WorkPagination work={work} />
      {dialog && <dialog.Form user={user} prescription={dialog.prescription} onClose={close} />}
    </>
  )
}

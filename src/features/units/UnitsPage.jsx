import { ApartmentOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Form, Input } from 'antd'
import { useState } from 'react'
import ActiveTag from '../../components/ActiveTag'
import ErrorAlert from '../../components/ErrorAlert'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { CODE_RULES, requiredText } from '../../components/formRules'
import PageHeader from '../../components/PageHeader'
import SearchTable from '../../components/SearchTable'
import SwitchField from '../../components/SwitchField'
import SyncCell from '../satusehat/SyncCell'
import { units } from './api'

function UnitForm({ unit, onClose }) {
  const { message } = App.useApp()
  const save = units.useSave()
  const submit = (values) =>
    save.mutate({ id: unit.id, ...values }, {
      onSuccess: () => {
        message.success('Poli tersimpan.')
        onClose()
      },
    })

  return (
    <FormModal
      icon={<ApartmentOutlined />}
      title={unit.id ? 'Ubah poli' : 'Tambah poli'}
      description={unit.id ? `Kode ${unit.code}` : 'Kode tidak bisa diubah setelah disimpan.'}
      initialValues={unit}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection>
        {!unit.id && (
          <Form.Item name="code" label="Kode" rules={CODE_RULES} className="span-4">
            <Input maxLength={20} placeholder="UMUM" autoFocus />
          </Form.Item>
        )}
        <Form.Item name="name" className={unit.id ? undefined : 'span-8'} label="Nama poli" rules={[requiredText('Isi nama poli')]}>
          <Input maxLength={150} placeholder="Poli Umum" />
        </Form.Item>
        {unit.id && <SwitchField name="isActive" label="Poli aktif" />}
      </FormSection>
    </FormModal>
  )
}

export default function UnitsPage() {
  const [editing, setEditing] = useState(null) // null: tertutup, {}: tambah, {id}: ubah
  const list = units.useList()
  const sync = units.useAction('sync')

  const columns = [
    { title: 'Kode', dataIndex: 'code' },
    { title: 'Nama', dataIndex: 'name', render: (name) => <strong>{name}</strong> },
    { title: 'Status', dataIndex: 'isActive', render: (active) => <ActiveTag active={active} /> },
    {
      title: 'SATUSEHAT',
      render: (_, unit) => (
        <SyncCell
          sync={unit.sync}
          loading={sync.isPending && sync.variables === unit.id}
          onSync={(callbacks) => sync.mutate(unit.id, callbacks)}
        />
      ),
    },
    { title: 'Aksi', render: (_, unit) => <Button size="small" onClick={() => setEditing(unit)}>Ubah</Button> },
  ]

  return (
    <>
      <PageHeader
        title="Poli"
        description="Unit layanan klinik. Dikirim ke SATUSEHAT sebagai Organization."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>Tambah poli</Button>}
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <Card>
        <SearchTable
          query={list}
          columns={columns}
          textOf={(u) => `${u.name} ${u.code}`}
          label="Cari poli"
          placeholder="Nama atau kode poli"
          emptyText="Belum ada poli"
        />
      </Card>
      {editing && <UnitForm unit={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

import { EnvironmentOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Form, Input, Select } from 'antd'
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
import { units } from '../units/api'
import { locations } from './api'

function LocationForm({ location, onClose }) {
  const { message } = App.useApp()
  const save = locations.useSave()
  const unitList = units.useList()
  // Poli nonaktif hanya ditampilkan jika memang sedang dipakai ruangan ini.
  const unitOptions = unitList.data?.items
    .filter((u) => u.isActive || u.id === location.unitId)
    .map((u) => ({ value: u.id, label: u.name }))

  const submit = (values) =>
    save.mutate({ id: location.id, ...values }, {
      onSuccess: () => {
        message.success('Ruangan tersimpan.')
        onClose()
      },
    })

  return (
    <FormModal
      width={640}
      icon={<EnvironmentOutlined />}
      description={location.id ? `Kode ${location.code}` : 'Kode tidak bisa diubah setelah disimpan.'}
      title={location.id ? 'Ubah ruangan' : 'Tambah ruangan'}
      initialValues={location}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection>
        <Form.Item name="unitId" className={location.id ? 'span-6' : 'span-8'} label="Poli" rules={[{ required: true, message: 'Pilih poli' }]}>
          <Select
            options={unitOptions}
            loading={unitList.isPending}
            placeholder="Pilih poli"
            notFoundContent="Belum ada poli. Tambahkan lewat menu Poli."
          />
        </Form.Item>
        {!location.id && (
          <Form.Item name="code" label="Kode" rules={CODE_RULES} className="span-4">
            <Input maxLength={20} placeholder="R-01" />
          </Form.Item>
        )}
        <Form.Item name="name" className="span-6" label="Nama ruangan" rules={[requiredText('Isi nama ruangan')]}>
          <Input maxLength={150} placeholder="Ruang Periksa 1" />
        </Form.Item>
        <Form.Item name="description" className={location.id ? undefined : 'span-6'} label="Keterangan">
          <Input maxLength={255} placeholder="Lantai 1, sebelah pendaftaran" />
        </Form.Item>
        {location.id && <SwitchField name="isActive" label="Ruangan aktif" />}
      </FormSection>
    </FormModal>
  )
}

export default function LocationsPage() {
  const [editing, setEditing] = useState(null) // null: tertutup, {}: tambah, {id}: ubah
  const list = locations.useList()
  const sync = locations.useAction('sync')

  const columns = [
    { title: 'Kode', dataIndex: 'code' },
    { title: 'Nama', dataIndex: 'name', render: (name) => <strong>{name}</strong> },
    { title: 'Poli', dataIndex: 'unitName' },
    { title: 'Status', dataIndex: 'isActive', render: (active) => <ActiveTag active={active} /> },
    {
      title: 'SATUSEHAT',
      render: (_, location) => (
        <SyncCell
          sync={location.sync}
          loading={sync.isPending && sync.variables === location.id}
          onSync={(callbacks) => sync.mutate(location.id, callbacks)}
        />
      ),
    },
    { title: 'Aksi', render: (_, location) => <Button size="small" onClick={() => setEditing(location)}>Ubah</Button> },
  ]

  return (
    <>
      <PageHeader
        title="Ruangan"
        description="Tempat pelayanan di setiap poli. Dikirim ke SATUSEHAT sebagai Location."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>Tambah ruangan</Button>}
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <Card>
        <SearchTable
          query={list}
          columns={columns}
          textOf={(l) => `${l.name} ${l.code} ${l.unitName} ${l.description}`}
          label="Cari ruangan"
          placeholder="Nama, kode, atau poli"
          emptyText="Belum ada ruangan"
        />
      </Card>
      {editing && <LocationForm location={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

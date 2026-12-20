import { PlusOutlined } from '@ant-design/icons'
import { StethoscopeIcon } from '../../components/icons'
import { App, Button, Card, Form, Input, Select, Typography } from 'antd'
import { useState } from 'react'
import ActiveTag from '../../components/ActiveTag'
import ErrorAlert from '../../components/ErrorAlert'
import FormModal from '../../components/FormModal'
import SwitchField from '../../components/SwitchField'
import FormSection from '../../components/FormSection'
import { NIK_RULE, requiredText } from '../../components/formRules'
import PageHeader from '../../components/PageHeader'
import SearchTable from '../../components/SearchTable'
import IhsCell from '../satusehat/IhsCell'
import { useIhsLookup } from '../satusehat/useIhsLookup'
import { practitioners } from './api'

const PROFESSIONS = {
  dokter: 'Dokter',
  dokter_gigi: 'Dokter Gigi',
  perawat: 'Perawat',
  bidan: 'Bidan',
  apoteker: 'Apoteker',
  lainnya: 'Lainnya',
}

const PROFESSION_OPTIONS = Object.entries(PROFESSIONS).map(([value, label]) => ({ value, label }))

function PractitionerForm({ practitioner, onClose, onSaved }) {
  const save = practitioners.useSave()
  const submit = (values) =>
    save.mutate({ id: practitioner.id, ...values }, { onSuccess: ({ id }) => onSaved(id, values.nik) })

  return (
    <FormModal
      width={680}
      icon={<StethoscopeIcon />}
      description="Nomor IHS dicari otomatis dari NIK setelah disimpan."
      title={practitioner.id ? 'Ubah tenaga kesehatan' : 'Tambah tenaga kesehatan'}
      initialValues={practitioner}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection>
        <Form.Item name="nik" label="NIK" className="span-5" rules={[{ required: true, message: 'Isi NIK' }, NIK_RULE]}>
          <Input maxLength={16} inputMode="numeric" autoFocus />
        </Form.Item>
        <Form.Item name="fullName" className="span-7" label="Nama lengkap dan gelar" rules={[requiredText('Isi nama lengkap')]}>
          <Input maxLength={150} />
        </Form.Item>
        <Form.Item name="profession" className="span-5" label="Profesi" rules={[{ required: true, message: 'Pilih profesi' }]}>
          <Select options={PROFESSION_OPTIONS} placeholder="Pilih profesi" />
        </Form.Item>
        <Form.Item name="sipNumber" className="span-7" label="Nomor SIP">
          <Input maxLength={100} />
        </Form.Item>
        {practitioner.id && <SwitchField name="isActive" label="Masih bertugas" />}
      </FormSection>
    </FormModal>
  )
}

export default function PractitionersPage() {
  const { message } = App.useApp()
  const [editing, setEditing] = useState(null) // null: tertutup, {}: tambah, {id}: ubah
  const list = practitioners.useList()
  const ihs = useIhsLookup(practitioners)

  const handleSaved = (id, nik) => {
    const needsLookup = !editing.ihsNumber || editing.nik !== nik
    setEditing(null)
    message.success('Data tenaga kesehatan tersimpan.')
    if (needsLookup) ihs.lookup(id)
  }

  const columns = [
    {
      title: 'Nama',
      render: (_, p) => (
        <>
          <strong>{p.fullName}</strong>
          <br />
          <Typography.Text type="secondary">{PROFESSIONS[p.profession]}</Typography.Text>
        </>
      ),
    },
    { title: 'NIK', dataIndex: 'nik' },
    { title: 'Nomor SIP', dataIndex: 'sipNumber', render: (sip) => sip || '–' },
    { title: 'Nomor IHS', render: (_, p) => <IhsCell item={p} {...ihs} /> },
    { title: 'Status', dataIndex: 'isActive', render: (active) => <ActiveTag active={active} /> },
    { title: 'Aksi', render: (_, p) => <Button size="small" onClick={() => setEditing(p)}>Ubah</Button> },
  ]

  return (
    <>
      <PageHeader
        title="Tenaga Kesehatan"
        description="Dokter dan nakes yang melayani pasien, ditautkan dengan nomor IHS."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>Tambah nakes</Button>}
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <Card>
        <SearchTable
          query={list}
          columns={columns}
          textOf={(p) => `${p.fullName} ${p.nik} ${p.sipNumber} ${p.ihsNumber} ${PROFESSIONS[p.profession]}`}
          label="Cari tenaga kesehatan"
          placeholder="Nama, NIK, SIP, atau profesi"
          emptyText="Belum ada tenaga kesehatan"
        />
      </Card>
      {editing && <PractitionerForm practitioner={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
    </>
  )
}

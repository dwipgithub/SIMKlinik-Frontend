import { ExperimentOutlined } from '@ant-design/icons'
import { App, Button, Card, DatePicker, Form, Input, InputNumber, Popconfirm, Select } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { createResource } from '../../api/resource'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import SearchSelect from '../../components/SearchSelect'
import { requiredText } from '../../components/formRules'
import { formatDate } from '../../lib/format'
import { useCatalog } from '../catalog/api'
import { useOptions, visits } from '../visits/api'

const immunizations = createResource('immunizations')
const toOptions = (items) => items?.map(({ code, label }) => ({ value: code, label }))

function ImmunizationForm({ visit, user, onClose }) {
  const { message } = App.useApp()
  const { data: catalog } = useCatalog()
  const options = useOptions()
  const save = visits.useSubmit('immunizations')

  const submit = ({ vaccineId, expiresOn, ...values }) =>
    save.mutate({ id: visit.id, ...values, vaccineId: vaccineId.value, site: values.site ?? '', expiresOn: expiresOn.format('YYYY-MM-DD') }, {
      onSuccess: () => {
        message.success('Imunisasi tercatat.')
        onClose()
      },
    })

  return (
    <FormModal
      width={760}
      icon={<ExperimentOutlined />}
      title="Catat imunisasi"
      description={visit.patientName}
      initialValues={{ doseNumber: 1, doseMl: 0.5, route: 'inj.intramuscular', practitionerId: user.practitionerId ?? undefined }}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection title="Vaksin">
        <Form.Item name="vaccineId" label="Nama vaksin" rules={[{ required: true, message: 'Pilih vaksin' }]}>
          <SearchSelect
            path="medicines"
            params={{ kind: 'vaccine', active: true }}
            toOption={({ id, name }) => ({ value: id, label: name })}
            placeholder="Cari nama vaksin"
            notFoundContent="Belum ada vaksin. Farmasi dapat menambahkannya di Obat dan Stok."
          />
        </Form.Item>
          <Form.Item name="doseNumber" className="span-3" label="Dosis ke" rules={[{ required: true, message: 'Isi' }]}>
            <InputNumber min={1} max={20} precision={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="doseMl" className="span-3" label="Jumlah" rules={[{ required: true, message: 'Isi' }]}>
            <InputNumber min={0.01} max={10} suffix="mL" controls={false} decimalSeparator="," style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="lotNumber" className="span-3" label="Nomor batch" rules={[requiredText('Isi nomor batch')]}><Input maxLength={50} /></Form.Item>
          <Form.Item name="expiresOn" className="span-3" label="Kedaluwarsa" rules={[{ required: true, message: 'Isi tanggal' }]}>
            <DatePicker format={['DD-MM-YYYY', 'DDMMYYYY']} minDate={dayjs()} style={{ width: '100%' }} />
          </Form.Item>
      </FormSection>
      <FormSection title="Pemberian">
        <Form.Item name="route" className="span-6" label="Cara pemberian" rules={[{ required: true, message: 'Pilih cara pemberian' }]}>
          <Select options={toOptions(catalog?.immunizationRoutes)} />
        </Form.Item>
        <Form.Item noStyle dependencies={['route']}>
          {({ getFieldValue }) => getFieldValue('route') !== 'O' && (
            <Form.Item name="site" className="span-6" label="Lokasi suntikan" rules={[{ required: true, message: 'Pilih lokasi' }]}>
              <Select options={toOptions(catalog?.immunizationSites)} placeholder="Pilih lokasi" />
            </Form.Item>
          )}
        </Form.Item>
        <Form.Item name="reason" className="span-6" label="Kategori" rules={[{ required: true, message: 'Pilih kategori' }]}>
          <Select options={toOptions(catalog?.immunizationReasons)} placeholder="Pilih kategori" />
        </Form.Item>
        <Form.Item name="practitionerId" className="span-6" label="Petugas yang menyuntik" rules={[{ required: true, message: 'Pilih petugas' }]}>
          <Select options={options.data?.practitioners.map(({ id, name }) => ({ value: id, label: name }))} placeholder="Pilih petugas" />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

export default function ImmunizationCard({ visit, user, items }) {
  const { message } = App.useApp()
  const { data: catalog } = useCatalog()
  const [adding, setAdding] = useState(false)
  const cancel = immunizations.useAction('cancel')
  const canAdd = visit.status === 'in_progress'
  if (!canAdd && items.length === 0) return null

  return (
    <Card
      title="Imunisasi"
      extra={canAdd && <Button onClick={() => setAdding(true)}>Catat imunisasi</Button>}
    >
      {items.length === 0 && 'Belum ada riwayat imunisasi.'}
      {items.map(({ id, visitId, vaccineName, vaccineGroup, doseNumber, lotNumber, givenAt }) => (
        <div key={id} style={{ marginBottom: 8 }}>
          <strong>{catalog?.vaccineGroups.find(({ code }) => code === vaccineGroup)?.label ?? vaccineName}</strong> dosis {doseNumber}
          {visitId === visit.id && (
            <Popconfirm
              title="Tandai sebagai salah catat?"
              okText="Ya"
              cancelText="Tidak"
              onConfirm={() => cancel.mutate(id, { onError: (error) => message.error(error.message) })}
            >
              <Button size="small" type="link">Batalkan</Button>
            </Popconfirm>
          )}
          <div>{formatDate(givenAt)}, {vaccineName}, batch {lotNumber}</div>
        </div>
      ))}
      {adding && <ImmunizationForm visit={visit} user={user} onClose={() => setAdding(false)} />}
    </Card>
  )
}

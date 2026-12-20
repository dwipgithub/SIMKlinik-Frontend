import { CalendarOutlined } from '@ant-design/icons'
import { App, Form, Input, Radio, Select } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import SearchSelect from '../../components/SearchSelect'
import { MIN_KEYWORD } from '../patients/api'
import { PAYMENT_TYPES, SERVICE_HINTS, SERVICE_TYPES, useOptions, visits } from './api'

const PAYMENT_OPTIONS = Object.entries(PAYMENT_TYPES).map(([value, label]) => ({ value, label }))

const SERVICE_OPTIONS = Object.entries(SERVICE_TYPES).map(([value, label]) => ({ value, label }))

const patientOption = (p) => ({ value: p.id, label: `${p.fullName} (${p.medicalRecordNumber})` })
const toOptions = (items) => items?.map(({ id, name }) => ({ value: id, label: name }))

// Field ruangan mengikuti poli yang dipilih.
function LocationField({ locations }) {
  const unitId = Form.useWatch('unitId')
  return (
    <Form.Item name="locationId" className="span-6" label="Ruangan" rules={[{ required: true, message: 'Pilih ruangan' }]}>
      <Select
        options={toOptions(locations?.filter((l) => l.unitId === unitId))}
        disabled={!unitId}
        placeholder={unitId ? 'Pilih ruangan' : 'Pilih poli dulu'}
        notFoundContent="Poli ini belum punya ruangan"
      />
    </Form.Item>
  )
}

function UnitField({ units, locations }) {
  const form = Form.useFormInstance()
  // Jika hanya ada satu ruangan, langsung dipilihkan.
  const handleChange = (unitId) => {
    const available = locations.filter((l) => l.unitId === unitId)
    form.setFieldValue('locationId', available.length === 1 ? available[0].id : undefined)
  }
  return (
    <Form.Item name="unitId" className="span-6" label="Poli" rules={[{ required: true, message: 'Pilih poli' }]}>
      <Select options={toOptions(units)} onChange={handleChange} placeholder="Pilih poli" notFoundContent="Belum ada poli" />
    </Form.Item>
  )
}

export default function VisitForm({ patient, onClose }) {
  const { modal } = App.useApp()
  const options = useOptions()
  const save = visits.useSave()

  const submit = ({ patient: selected, ...values }) =>
    save.mutate({ ...values, patientId: selected.value }, {
      onSuccess: ({ queueNumber }) => {
        onClose()
        modal.success({
          title: 'Pasien terdaftar',
          content: <>Nomor antrean <strong style={{ fontSize: 28, display: 'block' }}>{queueNumber}</strong></>,
        })
      },
    })

  return (
    <FormModal
      width={760}
      icon={<CalendarOutlined />}
      title="Daftarkan kunjungan"
      description="Nomor antrean muncul setelah disimpan."
      initialValues={{ patient: patient && patientOption(patient), paymentType: 'umum', serviceType: 'general' }}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection title="Pasien dan layanan">
        <Form.Item name="patient" className="span-6" label="Pasien" rules={[{ required: true, message: 'Pilih pasien' }]}>
          <SearchSelect
            path="patients"
            minLength={MIN_KEYWORD}
            toOption={patientOption}
            disabled={Boolean(patient)}
            placeholder="Cari nama, NIK, atau nomor rekam medis"
          />
        </Form.Item>
        <Form.Item noStyle dependencies={['serviceType']}>
          {({ getFieldValue }) => (
            <Form.Item name="serviceType" className="span-6" label="Jenis layanan" rules={[{ required: true }]} extra={SERVICE_HINTS[getFieldValue('serviceType')]}>
              <Select options={SERVICE_OPTIONS} />
            </Form.Item>
          )}
        </Form.Item>
      </FormSection>
      <FormSection title="Tujuan">
        <UnitField units={options.data?.units} locations={options.data?.locations} />
        <LocationField locations={options.data?.locations} />
        <Form.Item name="practitionerId" className="span-6" label="Dokter atau nakes" rules={[{ required: true, message: 'Pilih dokter atau nakes' }]}>
          <Select
            showSearch={{ optionFilterProp: 'label' }}
            options={toOptions(options.data?.practitioners)}
            placeholder="Pilih dokter atau nakes"
          />
        </Form.Item>
        <Form.Item name="paymentType" className="span-6" label="Pembayaran" rules={[{ required: true }]}>
          <Radio.Group optionType="button" options={PAYMENT_OPTIONS} />
        </Form.Item>
        <Form.Item name="complaint" label="Keluhan">
          <Input maxLength={255} placeholder="Batuk sejak 3 hari" />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

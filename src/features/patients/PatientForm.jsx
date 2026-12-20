import { UserAddOutlined } from '@ant-design/icons'
import { DatePicker, Form, Input, InputNumber } from 'antd'
import dayjs from 'dayjs'
import ChoiceCards from '../../components/ChoiceCards'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { NIK_RULE, requiredText } from '../../components/formRules'
import SearchSelect from '../../components/SearchSelect'
import SwitchField from '../../components/SwitchField'
import { MIN_KEYWORD, patients } from './api'
import RegionField from './RegionField'

const API_DATE = 'YYYY-MM-DD'
const motherOption = (p) => ({ value: p.id, label: `${p.fullName} (${p.medicalRecordNumber})` })

const GENDERS = [{ value: 'male', label: 'Laki-laki' }, { value: 'female', label: 'Perempuan' }]

// Bayi tanpa NIK didaftarkan ke SATUSEHAT dengan NIK ibunya, jadi perlu data ibu dan alamat lengkap.
function MotherFields() {
  return (
    <>
      <Form.Item name="mother" label="Ibu" className="span-9" tooltip="Ibu harus sudah terdaftar sebagai pasien dan punya NIK." rules={[{ required: true, message: 'Pilih ibu' }]}>
        <SearchSelect path="patients" minLength={MIN_KEYWORD} toOption={motherOption} placeholder="Cari nama atau NIK ibu" />
      </Form.Item>
      <Form.Item name="birthOrder" label="Bayi ke" className="span-3" tooltip="Untuk bayi kembar: 1 untuk yang lahir pertama, 2 untuk berikutnya.">
        <InputNumber min={1} max={5} precision={0} style={{ width: '100%' }} />
      </Form.Item>
    </>
  )
}

// Susunan isian mengikuti pilihan bayi tanpa NIK.
function PatientFields() {
  const form = Form.useFormInstance()
  const newborn = Form.useWatch('newborn', form) ?? form.getFieldValue('newborn')
  return (
    <>
      <FormSection title="Identitas">
        <SwitchField name="newborn" label="Bayi yang belum punya NIK" />
        {newborn ? <MotherFields /> : (
          <Form.Item name="nik" label="NIK" className="span-5" rules={[NIK_RULE]}>
            <Input maxLength={16} inputMode="numeric" autoFocus />
          </Form.Item>
        )}
        <Form.Item
          name="fullName"
          label="Nama lengkap"
          className={newborn ? undefined : 'span-7'}
          rules={[requiredText('Isi nama lengkap')]}
          extra={newborn && 'Gunakan nama asli. SATUSEHAT tidak menerima nama sementara seperti By. Ny.'}
        >
          <Input maxLength={150} />
        </Form.Item>
        <Form.Item name="gender" label="Jenis kelamin" className="span-7" rules={[{ required: true, message: 'Pilih jenis kelamin' }]}>
          <ChoiceCards options={GENDERS} />
        </Form.Item>
        <Form.Item name="birthDate" label="Tanggal lahir" className="span-5" rules={[{ required: true, message: 'Isi tanggal lahir' }]}>
          <DatePicker
            format={['DD-MM-YYYY', 'DDMMYYYY']}
            placeholder="31-12-1990"
            minDate={dayjs('1900-01-01')}
            maxDate={dayjs()}
            style={{ width: '100%' }}
          />
        </Form.Item>
      </FormSection>
      <FormSection title="Kontak dan alamat">
        <Form.Item
          name="phone"
          label="Nomor telepon"
          className="span-4"
          rules={[{ pattern: /^[0-9+\- ]*$/, message: 'Gunakan angka saja' }]}
        >
          <Input maxLength={20} inputMode="tel" />
        </Form.Item>
        {newborn && (
          <Form.Item name="region" label="Kelurahan atau desa" className="span-8" rules={[{ required: true, message: 'Pilih kelurahan atau desa' }]}>
            <RegionField />
          </Form.Item>
        )}
        <Form.Item name="address" label="Alamat" className={newborn ? undefined : 'span-8'} rules={newborn ? [requiredText('Isi alamat')] : []}>
          <Input maxLength={255} />
        </Form.Item>
      </FormSection>
    </>
  )
}

export default function PatientForm({ patient, onClose, onSaved }) {
  const save = patients.useSave()
  const submit = ({ newborn, mother, region, ...values }) =>
    save.mutate(
      {
        id: patient.id,
        ...values,
        nik: newborn ? '' : values.nik ?? '',
        birthDate: values.birthDate.format(API_DATE),
        motherId: newborn ? mother.value : 0,
        birthOrder: newborn ? values.birthOrder ?? 1 : 0,
        villageCode: region?.code ?? '',
        villageName: region?.name ?? '',
      },
      { onSuccess: ({ id }) => onSaved(id, newborn ? 'bayi' : values.nik ?? '', values.fullName) },
    )

  return (
    <FormModal
      width={720}
      icon={<UserAddOutlined />}
      description="NIK boleh dikosongkan untuk pasien yang belum punya."
      title={patient.id ? `Ubah pasien ${patient.medicalRecordNumber}` : patient.motherId ? 'Daftarkan bayi' : 'Tambah pasien'}
      initialValues={{
        ...patient,
        newborn: Boolean(patient.motherId),
        mother: patient.motherId && { value: patient.motherId, label: patient.motherName },
        birthOrder: patient.birthOrder || 1,
        birthDate: patient.birthDate && dayjs(patient.birthDate),
        region: patient.villageCode ? { code: patient.villageCode, name: patient.villageName } : undefined,
      }}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <PatientFields />
    </FormModal>
  )
}

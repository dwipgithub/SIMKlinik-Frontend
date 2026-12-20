import { DeleteOutlined, ExperimentOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Form, InputNumber, Select, Skeleton } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { findTest, unitOf, useCatalog } from '../catalog/api'
import { tests } from './api'

const GENDERS = [{ value: '', label: 'Semua' }, { value: 'male', label: 'Laki-laki' }, { value: 'female', label: 'Perempuan' }]
const AGE_UNITS = [{ value: 'year', label: 'tahun' }, { value: 'month', label: 'bulan' }, { value: 'day', label: 'hari' }]
const NEW_ROW = { gender: '', ageFrom: 0, ageUnit: 'year', options: [] }

const isRated = ({ type }) => ['quantity', 'choice', 'multi'].includes(type)

function LimitFields({ def, name }) {
  if (def.type !== 'quantity') {
    return (
      <Form.Item
        name={[name, 'options']}
        label="Hasil yang normal"
        className="reference-options"
        rules={[{ required: true, message: 'Pilih hasil yang normal' }]}
      >
        <Select mode="multiple" options={def.options.map(({ code, label }) => ({ value: code, label }))} placeholder="Pilih satu atau lebih" />
      </Form.Item>
    )
  }
  const props = { min: def.min, max: def.max, controls: false, decimalSeparator: ',', style: { width: '100%' } }
  return (
    <>
      <Form.Item name={[name, 'low']} label="Batas bawah"><InputNumber {...props} placeholder="Tanpa batas" /></Form.Item>
      <Form.Item
        name={[name, 'high']}
        label="Batas atas"
        dependencies={[[def.key, name, 'low']]}
        rules={[
          ({ getFieldValue }) => ({
            validator: (_, high) => {
              const low = getFieldValue([def.key, name, 'low'])
              if (low == null && high == null) return Promise.reject(new Error('Isi salah satu batas'))
              return low != null && high != null && low > high ? Promise.reject(new Error('Lebih kecil dari batas bawah')) : Promise.resolve()
            },
          }),
        ]}
      >
        <InputNumber {...props} placeholder="Tanpa batas" />
      </Form.Item>
    </>
  )
}

function ItemReferences({ def }) {
  const unit = unitOf(def)?.trim()
  return (
    <FormSection title={unit ? `${def.label} (${unit})` : def.label}>
      <Form.List name={def.key}>
        {(fields, { add, remove }) => (
          <div className="reference-list">
            {fields.map(({ key, name }) => (
              <div key={key} className="reference-row">
                <Form.Item name={[name, 'gender']} label="Kelamin"><Select options={GENDERS} /></Form.Item>
                <Form.Item name={[name, 'ageFrom']} label="Umur dari" rules={[{ required: true, message: 'Isi' }]}>
                  <InputNumber min={0} max={50000} precision={0} controls={false} style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item
                  name={[name, 'ageTo']}
                  label="Sampai"
                  dependencies={[[def.key, name, 'ageFrom']]}
                  rules={[({ getFieldValue }) => ({
                    validator: (_, to) => (to != null && to < getFieldValue([def.key, name, 'ageFrom'])
                      ? Promise.reject(new Error('Terlalu kecil')) : Promise.resolve()),
                  })]}
                >
                  <InputNumber min={0} max={50000} precision={0} controls={false} placeholder="Seterusnya" style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item name={[name, 'ageUnit']} label="Satuan"><Select options={AGE_UNITS} /></Form.Item>
                <LimitFields def={def} name={name} />
                <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Hapus rujukan ${def.label}`} onClick={() => remove(name)} />
              </div>
            ))}
            <Button size="small" icon={<PlusOutlined />} aria-label={`Tambah rujukan ${def.label}`} onClick={() => add(NEW_ROW)}>Tambah rujukan</Button>
          </div>
        )}
      </Form.List>
    </FormSection>
  )
}

// Nilai rujukan satu pemeriksaan lab, bisa dibedakan menurut jenis kelamin dan umur.
export default function ReferenceForm({ test, onClose }) {
  const { message } = App.useApp()
  const { data: catalog } = useCatalog()
  const save = tests.useSubmit('references', 'put')
  const items = findTest(catalog, 'laboratory', test.code)?.items
  const initialValues = Object.groupBy(test.references, ({ item }) => item)

  const submit = (values) =>
    save.mutate(
      {
        id: test.id,
        references: Object.entries(values).flatMap(([item, rows = []]) =>
          rows.map(({ gender, ageUnit, ageFrom, ageTo, low, high, options }) => ({
            item, gender, ageUnit, ageFrom, ageTo: ageTo ?? null, low: low ?? null, high: high ?? null, options: options ?? [],
          }))),
      },
      {
        onSuccess: () => {
          message.success('Nilai rujukan tersimpan.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      width={860}
      icon={<ExperimentOutlined />}
      title={`Nilai rujukan ${test.label}`}
      description="Isi sesuai alat dan reagen yang dipakai. Angka batas termasuk normal."
      initialValues={initialValues}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      {items ? items.filter(isRated).map((def) => <ItemReferences key={def.key} def={def} />) : <Skeleton active />}
      {items && !items.every(isRated) && (
        <p>{items.some(isRated) ? 'Item lain pada pemeriksaan ini' : 'Hasil pemeriksaan ini berupa titer, jadi'} dinilai langsung oleh petugas.</p>
      )}
    </FormModal>
  )
}

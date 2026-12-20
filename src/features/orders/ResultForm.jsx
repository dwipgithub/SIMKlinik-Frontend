import { ExperimentOutlined } from '@ant-design/icons'
import { App, DatePicker, Form, Input, Select } from 'antd'
import dayjs from 'dayjs'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import CatalogField from '../catalog/CatalogField'
import { toForm, toValues } from '../catalog/api'
import { useOptions } from '../visits/api'
import { FLAGS, orders } from './api'
import { describeReference, flagOf } from './reference'

const FLAG_OPTIONS = Object.entries(FLAGS).map(([value, { label }]) => ({ value, label }))

const filled = (flags = {}) => Object.fromEntries(Object.entries(flags).filter(([, flag]) => flag))

export default function ResultForm({ order, test, user, onClose }) {
  const { message } = App.useApp()
  const options = useOptions()
  const save = orders.useSubmit('results')
  const fields = test.items.map((def) => [def.key, def])
  const references = order.currentReferences ?? {}

  // Penilaian mengikuti nilai rujukan setiap hasilnya diketik. Petugas tetap bisa mengubahnya.
  const assess = ({ values }, form) => {
    for (const key of Object.keys(values ?? {})) {
      if (references[key]) form.setFieldValue(['flags', key], flagOf(references[key], values[key]))
    }
  }
  const isText = test.items.every(({ type }) => type === 'text')

  const submit = ({ values, flags, collectedAt, ...rest }) =>
    save.mutate(
      { id: order.id, ...rest, conclusion: rest.conclusion ?? '', collectedAt: collectedAt.toISOString(), values: toValues(fields, values), flags: filled(flags) },
      {
        onSuccess: () => {
          message.success('Hasil tersimpan dan terlihat oleh dokter.')
          onClose()
        },
      },
    )

  return (
    <FormModal
      width={720}
      icon={<ExperimentOutlined />}
      title={test.label}
      description={order.patientName}
      initialValues={{
        practitionerId: order.performerId ?? user.practitionerId ?? undefined,
        collectedAt: dayjs(order.collectedAt ?? undefined),
        values: toForm(fields, order.values),
        flags: order.flags,
        conclusion: order.conclusion,
      }}
      save={save}
      onSubmit={submit}
      onValuesChange={assess}
      onClose={onClose}
    >
      <FormSection>
        <Form.Item
          name="collectedAt"
          className="span-6"
          label={order.kind === 'laboratory' ? 'Waktu pengambilan spesimen' : 'Waktu pemeriksaan'}
          rules={[{ required: true, message: 'Isi waktunya' }]}
        >
          <DatePicker showTime={{ format: 'HH:mm' }} format="D MMM YYYY HH:mm" allowClear={false} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="practitionerId" label="Petugas pemeriksa" className="span-6" rules={[{ required: true, message: 'Pilih petugas' }]}>
          <Select
            showSearch={{ optionFilterProp: 'label' }}
            options={options.data?.practitioners.map(({ id, name }) => ({ value: id, label: name }))}
            placeholder="Pilih petugas"
          />
        </Form.Item>
      </FormSection>
      <FormSection title="Hasil">
        {test.items.map((def) =>
          isText ? (
            <CatalogField key={def.key} def={def} name={['values', def.key]} required />
          ) : (
            <div key={def.key} className="result-row">
              <CatalogField
                def={def}
                name={['values', def.key]}
                required={test.items.length === 1 || order.values[def.key] != null}
                extra={references[def.key] && `Rujukan ${describeReference(def, references[def.key])}`}
              />
              <Form.Item name={['flags', def.key]} label="Penilaian">
                <Select allowClear options={FLAG_OPTIONS} placeholder="–" aria-label={`Penilaian ${def.label}`} />
              </Form.Item>
            </div>
          ),
        )}
        <Form.Item name="conclusion" label="Kesimpulan">
          <Input.TextArea autoSize={{ minRows: 2 }} maxLength={5000} />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

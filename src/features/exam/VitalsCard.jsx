import { App, Button, Card, Form, InputNumber } from 'antd'
import { visits } from '../visits/api'
import { withoutEmpty } from './codes'
import { VITALS } from './vitals'

// `prefix` dipakai jika tanda vital menjadi bagian form lain.
export function VitalsFields({ prefix = [] }) {
  return (
    <div className="vitals-grid">
      {VITALS.map(({ name, label, unit, min, max }) => (
        <Form.Item
          key={name}
          name={[...prefix, name]}
          label={label}
          rules={[{ type: 'number', min, max, message: `Antara ${min} dan ${max}` }]}
        >
          <InputNumber suffix={unit} controls={false} decimalSeparator="," style={{ width: '100%' }} />
        </Form.Item>
      ))}
    </div>
  )
}

export default function VitalsCard({ visitId, vitals, readOnly }) {
  const { message } = App.useApp()
  const save = visits.useSubmit('vitals', 'put')

  const submit = (values) => {
    save.mutate({ id: visitId, ...withoutEmpty(values) }, {
      onSuccess: () => message.success('Tanda vital tersimpan.'),
      onError: (error) => message.error(error.message),
    })
  }

  if (readOnly) {
    const filled = VITALS.filter(({ name }) => vitals[name] != null)
    return (
      <Card title="Tanda vital">
        {filled.length === 0 && 'Tidak dicatat.'}
        <dl className="patient-banner" style={{ margin: 0 }}>
          {filled.map(({ name, label, unit }) => (
            <div key={name}>
              <dt>{label}</dt>
              <dd>{vitals[name].toLocaleString('id-ID')} {unit}</dd>
            </div>
          ))}
        </dl>
      </Card>
    )
  }

  return (
    <Card title="Tanda vital">
      <Form name="vitals" layout="vertical" initialValues={vitals} onFinish={submit}>
        <VitalsFields />
        <Button htmlType="submit" loading={save.isPending}>Simpan tanda vital</Button>
      </Form>
    </Card>
  )
}

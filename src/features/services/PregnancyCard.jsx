import { CalendarOutlined } from '@ant-design/icons'
import { App, Button, Card, DatePicker, Form, InputNumber, Select } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { createResource } from '../../api/resource'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { formatDate } from '../../lib/format'
import { visits } from '../visits/api'

const pregnancies = createResource('pregnancies')
const API_DATE = 'YYYY-MM-DD'

const ANC_OPTIONS = [
  { value: 'K1M', label: 'K1 murni (trimester 1)' },
  { value: 'K1A', label: 'K1 akses' },
  ...['K2', 'K3', 'K4', 'K5', 'K6'].map((code) => ({ value: code, label: code })),
]

const END_REASONS = [
  { value: 'delivery', label: 'Persalinan' },
  { value: 'miscarriage', label: 'Keguguran atau kuret' },
  { value: 'lost', label: 'Kehilangan kontak' },
]

function EndForm({ id, onClose }) {
  const save = pregnancies.useSubmit('end')
  return (
    <FormModal
      icon={<CalendarOutlined />}
      title="Tutup episode kehamilan"
      save={save}
      onClose={onClose}
      onSubmit={({ endedOn, reason }) => save.mutate({ id, reason, endedOn: endedOn.format(API_DATE) }, { onSuccess: onClose })}
    >
      <FormSection>
        <Form.Item name="reason" className="span-6" label="Alasan" rules={[{ required: true, message: 'Pilih alasan' }]}>
          <Select options={END_REASONS} />
        </Form.Item>
        <Form.Item name="endedOn" className="span-6" label="Tanggal berakhir" rules={[{ required: true, message: 'Isi tanggal' }]}>
          <DatePicker format={['DD-MM-YYYY', 'DDMMYYYY']} maxDate={dayjs()} style={{ width: '100%' }} />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

export default function PregnancyCard({ visit, pregnancy, readOnly }) {
  const { message } = App.useApp()
  const save = visits.useSubmit('pregnancy', 'put')
  const [ending, setEnding] = useState(false)
  if (visit.serviceType !== 'anc') return null

  const facts = pregnancy && [
    ['Usia kehamilan', `${pregnancy.gestationalAge} minggu`],
    ['Perkiraan lahir', formatDate(pregnancy.dueDate)],
    ['HPHT', formatDate(pregnancy.lmp)],
    ['Status', `G${pregnancy.gravida}P${pregnancy.partus}A${pregnancy.abortus}`],
    visit.visitCode && ['Kunjungan', visit.visitCode],
    pregnancy.endedOn && ['Berakhir', formatDate(pregnancy.endedOn)],
  ].filter(Boolean)

  const submit = ({ lmp, ...values }) =>
    save.mutate({ id: visit.id, ...values, lmp: lmp.format(API_DATE), priorWeight: values.priorWeight ?? null }, {
      onSuccess: () => message.success('Data kehamilan tersimpan.'),
      onError: (error) => message.error(error.message),
    })

  return (
    <Card
      title="Kehamilan"
      extra={pregnancy && !pregnancy.endedOn && <Button onClick={() => setEnding(true)}>Tutup kehamilan</Button>}
    >
      {facts && (
        <dl className="patient-banner" style={{ margin: readOnly ? 0 : '0 0 12px' }}>
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      )}
      {!readOnly && (
        <Form
          name="pregnancy"
          layout="vertical"
          initialValues={{
            partus: 0, abortus: 0, ...pregnancy,
            lmp: pregnancy && dayjs(pregnancy.lmp),
            visitCode: visit.visitCode || undefined,
          }}
          onFinish={submit}
        >
          <div className="catalog-grid">
            <Form.Item name="lmp" label="HPHT" rules={[{ required: true, message: 'Isi HPHT' }]}>
              <DatePicker format={['DD-MM-YYYY', 'DDMMYYYY']} maxDate={dayjs()} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="gravida" label="Gravida" rules={[{ required: true, message: 'Isi gravida' }]}>
              <InputNumber min={1} max={25} precision={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="partus" label="Partus" rules={[{ required: true, message: 'Isi partus' }]}>
              <InputNumber min={0} max={25} precision={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="abortus" label="Abortus" rules={[{ required: true, message: 'Isi abortus' }]}>
              <InputNumber min={0} max={25} precision={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="priorWeight" label="Berat sebelum hamil">
              <InputNumber min={20} max={300} suffix="kg" controls={false} decimalSeparator="," style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="visitCode" label="Kunjungan ke" rules={[{ required: true, message: 'Pilih kunjungan' }]}>
              <Select options={ANC_OPTIONS} />
            </Form.Item>
          </div>
          <Button htmlType="submit" loading={save.isPending}>Simpan data kehamilan</Button>
        </Form>
      )}
      {ending && <EndForm id={pregnancy.id} onClose={() => setEnding(false)} />}
    </Card>
  )
}

import { PrinterOutlined } from '@ant-design/icons'
import { App, Button, Card, Checkbox, Form, Input, Popconfirm, Select, Tag } from 'antd'
import { findTest, useCatalog } from '../catalog/api'
import { useOptions, visits } from '../visits/api'
import { KINDS, ORDER_STATUS, orders } from './api'
import ImageStatus from './ImageStatus'
import ResultList from './ResultList'

const separator = '|'

function OrderForm({ visitId, catalog }) {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const create = visits.useSubmit('orders')
  const { data: options } = useOptions()
  const isAvailable = (kind, code) => !options?.inactiveTests.some((t) => t.kind === kind && t.code === code)

  // Dikelompokkan seperti formulir permintaan lab: Hematologi, Kimia darah, dan seterusnya.
  const groups = {}
  for (const kind of Object.keys(KINDS)) {
    for (const test of catalog[kind]) {
      if (!isAvailable(kind, test.code)) continue // dinonaktifkan di menu Layanan dan Tarif
      groups[test.group] ??= []
      groups[test.group].push({ value: kind + separator + test.code, label: test.label })
    }
  }
  const choices = Object.entries(groups).map(([label, items]) => ({ label, title: label, options: items }))

  const submit = ({ test, isUrgent, note }) => {
    const [kind, testCode] = test.split(separator)
    create.mutate({ id: visitId, kind, testCode, isUrgent: Boolean(isUrgent), note: note ?? '' }, {
      onSuccess: () => {
        form.resetFields()
        message.success('Permintaan dikirim ke petugas.')
      },
      onError: (error) => message.error(error.message),
    })
  }

  return (
    <Form form={form} name="order" layout="inline" onFinish={submit} style={{ rowGap: 12 }}>
      <Form.Item name="test" rules={[{ required: true, message: 'Pilih pemeriksaan' }]}>
        <Select
          showSearch={{ optionFilterProp: 'label' }}
          options={choices}
          placeholder="Pilih pemeriksaan"
          aria-label="Pemeriksaan"
          style={{ width: 260 }}
        />
      </Form.Item>
      <Form.Item name="note"><Input maxLength={255} placeholder="Catatan untuk petugas" aria-label="Catatan" /></Form.Item>
      <Form.Item name="isUrgent" valuePropName="checked"><Checkbox>CITO</Checkbox></Form.Item>
      <Button htmlType="submit" loading={create.isPending}>Minta</Button>
    </Form>
  )
}

// Permintaan dan hasil lab serta radiologi di halaman pemeriksaan.
export default function OrdersCard({ visitId, items, canOrder }) {
  const { message } = App.useApp()
  const { data: catalog } = useCatalog()
  const cancel = orders.useAction('cancel')

  if (!canOrder && items.length === 0) return null
  const hasLabResult = items.some(({ kind, status }) => kind === 'laboratory' && status === 'completed')
  return (
    <Card
      title="Lab dan radiologi"
      loading={!catalog}
      // Dibuka di tab baru agar pemeriksaan yang belum disimpan tidak hilang.
      extra={hasLabResult && <Button icon={<PrinterOutlined />} href={`/hasil-lab/${visitId}`} target="_blank">Cetak hasil lab</Button>}
    >
      {catalog && items.map((order) => {
        const test = findTest(catalog, order.kind, order.testCode)
        const status = ORDER_STATUS[order.status]
        return (
          <div key={order.id} style={{ marginBottom: 16 }}>
            <strong>{test.label}</strong> <Tag color={status.color}>{status.label}</Tag>
            {order.isUrgent && <Tag color="red">CITO</Tag>}
            {canOrder && order.status === 'ordered' && (
              <Popconfirm
                title="Batalkan permintaan ini?"
                okText="Batalkan"
                cancelText="Tidak"
                onConfirm={() => cancel.mutate(order.id, { onError: (error) => message.error(error.message) })}
              >
                <Button size="small" type="link">Batalkan</Button>
              </Popconfirm>
            )}
            <ImageStatus order={order} canCheck={canOrder} />
            {order.status === 'completed' && <ResultList order={order} test={test} />}
          </div>
        )
      })}
      {catalog && canOrder && <OrderForm visitId={visitId} catalog={catalog} />}
    </Card>
  )
}

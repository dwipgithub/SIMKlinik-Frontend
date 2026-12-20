import { App, Button, Card, Form, Popconfirm, Select, Space, Tag } from 'antd'
import { createResource } from '../../api/resource'
import SearchSelect from '../../components/SearchSelect'
import { visits } from '../visits/api'
import { codeOption } from './codes'

const allergies = createResource('allergies')

const CATEGORIES = [
  { value: 'medication', label: 'Obat' },
  { value: 'food', label: 'Makanan' },
  { value: 'environment', label: 'Lingkungan' },
]

export default function AllergyCard({ visitId, items, readOnly }) {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const category = Form.useWatch('category', form)
  const add = visits.useSubmit('allergies')
  const cancel = allergies.useAction('cancel')
  const onError = (error) => message.error(error.message)

  const submit = ({ allergy, category }) =>
    add.mutate({ id: visitId, code: allergy.value, category }, { onSuccess: () => form.resetFields(), onError })

  return (
    <Card title="Alergi">
      <Space wrap style={{ marginBottom: readOnly ? 0 : 16 }}>
        {items.length === 0 && 'Belum ada alergi tercatat.'}
        {items.map(({ id, label }) => (
          <Space key={id} size={2}>
            <Tag color="red">{label}</Tag>
            {!readOnly && (
              <Popconfirm
                title="Tandai sebagai salah catat?"
                okText="Ya"
                cancelText="Tidak"
                onConfirm={() => cancel.mutate(id, { onError })}
              >
                <Button size="small" type="link">Batalkan</Button>
              </Popconfirm>
            )}
          </Space>
        ))}
      </Space>
      {!readOnly && (
        <Form form={form} name="allergy" layout="inline" onFinish={submit} style={{ rowGap: 12 }}>
          <Form.Item name="category" rules={[{ required: true, message: 'Pilih jenis' }]}>
            <Select
              options={CATEGORIES}
              placeholder="Jenis"
              aria-label="Jenis alergi"
              onChange={() => form.setFieldValue('allergy', undefined)}
              style={{ width: 130 }}
            />
          </Form.Item>
          <Form.Item name="allergy" rules={[{ required: true, message: 'Pilih alergi' }]}>
            <SearchSelect
              path="terminologies"
              // Obat memakai kode KFA, selainnya SNOMED CT.
              params={{ system: category === 'medication' ? 'drug' : 'allergy' }}
              toOption={codeOption}
              disabled={!category}
              placeholder={category ? 'Cari penyebab alergi' : 'Pilih jenis dulu'}
              aria-label="Alergi"
              style={{ width: 300 }}
            />
          </Form.Item>
          <Button htmlType="submit" loading={add.isPending}>Tambah</Button>
        </Form>
      )}
    </Card>
  )
}

import { SwapOutlined } from '@ant-design/icons'
import { App, Form, Input, Radio } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import RupiahInput from '../../components/RupiahInput'
import { shifts } from './api'

// Uang laci di luar pembayaran pasien: belanja kecil, tambahan uang kembalian, atau pengembalian ke pasien.
export default function CashEntryForm({ shift, onClose }) {
  const { message } = App.useApp()
  const save = shifts.useSubmit('entries')
  return (
    <FormModal
      icon={<SwapOutlined />}
      title="Kas masuk atau keluar"
      description="Di luar pembayaran pasien."
      initialValues={{ direction: -1 }}
      save={save}
      onClose={onClose}
      onSubmit={({ direction, amount, note }) =>
        save.mutate({ id: shift.id, amount: direction * amount, note }, {
          onSuccess: () => {
            message.success('Kas tercatat.')
            onClose()
          },
        })
      }
    >
      <FormSection>
        <Form.Item name="direction" label="Jenis" rules={[{ required: true }]}>
          <Radio.Group optionType="button" options={[{ value: -1, label: 'Uang keluar' }, { value: 1, label: 'Uang masuk' }]} />
        </Form.Item>
        <Form.Item
          name="amount"
          label="Jumlah"
          rules={[{ required: true, message: 'Isi jumlah' }, { type: 'number', min: 1, message: 'Lebih dari 0' }]}
        >
          <RupiahInput />
        </Form.Item>
        <Form.Item name="note" label="Keterangan" rules={[requiredText('Isi keterangan')]}>
          <Input maxLength={255} placeholder="Beli air minum, atau pengembalian kuitansi 12" />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

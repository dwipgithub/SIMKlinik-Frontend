import { WalletOutlined } from '@ant-design/icons'
import { App, Form } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import RupiahInput from '../../components/RupiahInput'
import { formatRupiah } from '../../lib/format'
import { shifts } from './api'

export default function OpenShiftForm({ cashLeft, onClose, onOpened }) {
  const { message } = App.useApp()
  const save = shifts.useSave()
  return (
    <FormModal
      icon={<WalletOutlined />}
      title="Buka shift"
      description="Hitung uang tunai di laci sebelum mulai menerima pembayaran."
      okText="Buka shift"
      initialValues={{ openingCash: cashLeft }}
      save={save}
      onClose={onClose}
      onSubmit={(values) =>
        save.mutate(values, {
          onSuccess: () => {
            message.success('Shift dibuka.')
            onClose()
            onOpened?.()
          },
        })
      }
    >
      <FormSection>
        <Form.Item
          name="openingCash"
          label="Uang di laci (modal awal)"
          extra={cashLeft > 0 && `Shift sebelumnya meninggalkan ${formatRupiah(cashLeft)}. Hitung ulang, lalu ubah jika berbeda.`}
          rules={[{ required: true, message: 'Isi jumlah uangnya, atau 0' }]}
        >
          <RupiahInput autoFocus />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

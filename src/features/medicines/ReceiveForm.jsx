import { InboxOutlined } from '@ant-design/icons'
import { App, DatePicker, Form, Input, InputNumber } from 'antd'
import dayjs from 'dayjs'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import { formatNumber } from '../../lib/format'
import { medicines } from './api'

export default function ReceiveForm({ medicine, onClose }) {
  const { message } = App.useApp()
  const save = medicines.useSubmit('receive')
  const submit = ({ expiresOn, ...values }) =>
    save.mutate({ id: medicine.id, ...values, note: values.note ?? '', expiresOn: expiresOn.format('YYYY-MM-DD') }, {
      onSuccess: () => {
        message.success('Stok bertambah.')
        onClose()
      },
    })

  return (
    <FormModal
      icon={<InboxOutlined />}
      title="Barang masuk"
      description={medicine.name}
      okText="Tambah stok"
      save={save}
      onClose={onClose}
      onSubmit={submit}
    >
      <FormSection title={`Stok sekarang: ${formatNumber(medicine.stock)} ${medicine.unit}`}>
        <Form.Item name="quantity" label="Jumlah masuk" className="span-4" rules={[{ required: true, message: 'Isi jumlah' }]}>
          <InputNumber precision={0} min={1} max={1_000_000} suffix={medicine.unit} controls={false} autoFocus style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="batchNumber" label="Nomor batch" className="span-4" rules={[requiredText('Isi nomor batch')]}>
          <Input maxLength={50} placeholder="Lihat kemasan" />
        </Form.Item>
        <Form.Item name="expiresOn" label="Kedaluwarsa" className="span-4" rules={[{ required: true, message: 'Isi tanggal' }]}>
          <DatePicker format={['DD-MM-YYYY', 'DDMMYYYY']} minDate={dayjs()} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="note" label="Keterangan">
          <Input maxLength={200} placeholder="Faktur 123, PT Contoh Farma" />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

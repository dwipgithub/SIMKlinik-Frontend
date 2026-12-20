import { InboxOutlined } from '@ant-design/icons'
import { App, DatePicker, Form, Input, InputNumber } from 'antd'
import dayjs from 'dayjs'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import { formatNumber } from '../../lib/format'

// Menyamakan satu batch dengan keadaan di rak: salah hitung, rusak, hilang, atau dibuang.
export default function BatchForm({ medicine, batch, onClose }) {
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const save = useMutation({
    mutationFn: (body) => api.put(`/medicines/${medicine.id}/batches/${batch.id}`, body),
    onSuccess: () => {
      queryClient.invalidateQueries()
      message.success('Batch tersimpan.')
      onClose()
    },
  })

  return (
    <FormModal
      icon={<InboxOutlined />}
      title="Sesuaikan batch"
      description={medicine.name}
      save={save}
      onClose={onClose}
      initialValues={{ ...batch, expiresOn: batch.expiresOn ? dayjs(batch.expiresOn) : undefined }}
      onSubmit={({ expiresOn, batchNumber, ...values }) =>
        save.mutate({ ...values, batchNumber: batchNumber ?? '', expiresOn: expiresOn?.format('YYYY-MM-DD') ?? null })
      }
    >
      <FormSection title={`Tercatat: ${formatNumber(batch.quantity)} ${medicine.unit}`}>
        <Form.Item
          name="quantity"
          label="Jumlah di rak"
          className="span-4"
          tooltip="Isi jumlah sebenarnya, selisihnya dihitung otomatis. Isi 0 jika semuanya dibuang."
          rules={[{ required: true, message: 'Isi jumlah' }]}
        >
          <InputNumber precision={0} min={0} max={1_000_000} suffix={medicine.unit} controls={false} autoFocus style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="batchNumber" label="Nomor batch" className="span-4"><Input maxLength={50} /></Form.Item>
        <Form.Item
          name="expiresOn"
          label="Kedaluwarsa"
          className="span-4"
          rules={batch.expiresOn ? [{ required: true, message: 'Isi tanggal' }] : []}
        >
          <DatePicker format={['DD-MM-YYYY', 'DDMMYYYY']} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="note" label="Alasan" rules={[requiredText('Isi alasan')]}>
          <Input maxLength={200} placeholder="Hitung ulang, rusak, atau dibuang karena kedaluwarsa" />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

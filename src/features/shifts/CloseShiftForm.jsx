import { LockOutlined } from '@ant-design/icons'
import { App, Form, Input } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import RupiahInput from '../../components/RupiahInput'
import { formatRupiah } from '../../lib/format'
import { describeDifference, shifts } from './api'
import ShiftBreakdown from './ShiftBreakdown'

export default function CloseShiftForm({ shift, onClose, onClosed }) {
  const { message } = App.useApp()
  const save = shifts.useSubmit('close')
  return (
    <FormModal
      width={640}
      icon={<LockOutlined />}
      title="Tutup shift"
      description={`Hitung uang tunai di laci ${shift.userName}.`}
      okText="Tutup shift"
      save={save}
      onClose={onClose}
      onSubmit={({ countedCash, depositedCash, note }) =>
        save.mutate({ id: shift.id, countedCash, depositedCash: depositedCash ?? 0, note: note ?? '' }, {
          onSuccess: () => {
            message.success('Shift ditutup.')
            onClosed()
          },
        })
      }
    >
      <FormSection title="Menurut catatan"><ShiftBreakdown shift={shift} /></FormSection>
      <FormSection title="Menurut hitungan Anda">
        <Form.Item name="countedCash" label="Uang tunai di laci" className="span-6" rules={[{ required: true, message: 'Hitung lalu isi' }]}>
          <RupiahInput autoFocus />
        </Form.Item>
        <Form.Item
          name="depositedCash"
          label="Disetor"
          className="span-6"
          tooltip="Uang yang diambil dari laci untuk disetor. Sisanya menjadi modal awal shift berikutnya."
          dependencies={['countedCash']}
          rules={[({ getFieldValue }) => ({
            validator: (_, value) => (value > (getFieldValue('countedCash') ?? 0) ? Promise.reject(new Error('Melebihi uang di laci')) : Promise.resolve()),
          })]}
        >
          <RupiahInput placeholder="0" />
        </Form.Item>
        <Form.Item noStyle dependencies={['countedCash']}>
          {({ getFieldValue }) => {
            const counted = getFieldValue('countedCash')
            if (counted == null) return null
            const difference = counted - shift.expectedCash
            return (
              <>
                <p className={`shift-difference${difference === 0 ? '' : ' is-off'}`}>
                  Selisih: <strong>{describeDifference(difference)}{difference !== 0 && ` ${formatRupiah(Math.abs(difference))}`}</strong>
                </p>
                <Form.Item name="note" label="Keterangan" rules={difference === 0 ? [] : [requiredText('Jelaskan selisihnya')]}>
                  <Input maxLength={255} placeholder="Salah memberi kembalian" />
                </Form.Item>
              </>
            )
          }}
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

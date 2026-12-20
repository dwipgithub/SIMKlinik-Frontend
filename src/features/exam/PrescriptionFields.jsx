import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Form, Input, InputNumber } from 'antd'
import SearchSelect from '../../components/SearchSelect'
import { medicineOption } from '../medicines/api'

export default function PrescriptionFields() {
  const selected = Form.useWatch('prescriptions') ?? []
  // Obat yang sudah ada di baris lain tidak bisa dipilih lagi.
  const optionFor = (index) => (medicine) => ({
    ...medicineOption(medicine),
    disabled: selected.some((item, i) => i !== index && item?.medicineId?.value === medicine.id),
  })

  return (
    <Form.List name="prescriptions">
      {(fields, { add, remove }) => (
        <>
          {fields.map(({ key, name }) => (
            <div key={key} className="prescription-row">
              <Form.Item name={[name, 'medicineId']} label="Obat" rules={[{ required: true, message: 'Pilih obat' }]}>
                <SearchSelect
                  path="medicines"
                  params={{ kind: 'medicine', active: true }}
                  toOption={optionFor(name)}
                  placeholder="Cari nama obat"
                  popupMatchSelectWidth={320}
                />
              </Form.Item>
              <Form.Item name={[name, 'frequency']} label="Kali sehari" rules={[{ required: true, message: 'Isi' }]}>
                <InputNumber min={1} max={24} precision={0} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name={[name, 'dose']} label="Dosis" rules={[{ required: true, message: 'Isi' }]}>
                <InputNumber min={0.1} max={1000} step={0.5} decimalSeparator="," style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name={[name, 'quantity']} label="Jumlah" rules={[{ required: true, message: 'Isi' }]}>
                <InputNumber min={1} max={1000} precision={0} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name={[name, 'instruction']} label="Aturan">
                <Input maxLength={255} placeholder="Sesudah makan" />
              </Form.Item>
              <Form.Item label=" " colon={false}>
                <Button type="text" danger icon={<DeleteOutlined />} aria-label="Hapus obat" onClick={() => remove(name)} />
              </Form.Item>
            </div>
          ))}
          <Button className="add-row" icon={<PlusOutlined />} onClick={() => add()}>Tambah obat</Button>
        </>
      )}
    </Form.List>
  )
}

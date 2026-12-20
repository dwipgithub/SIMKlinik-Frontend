import { DeleteOutlined, PlusOutlined, WalletOutlined } from '@ant-design/icons'
import { Alert, Button, Checkbox, Form, InputNumber, Radio, Select } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { formatRupiah } from '../../lib/format'
import { tariffs } from '../tariffs/api'
import { bills, PAYMENT_METHODS } from './api'
import CoverageField from './CoverageField'

const METHOD_OPTIONS = Object.entries(PAYMENT_METHODS).map(([value, label]) => ({ value, label }))

const sum = (lines) => lines.reduce((total, { quantity, price }) => total + quantity * price, 0)

function ServiceFields({ available }) {
  const selected = Form.useWatch('services') ?? []
  const optionsFor = (index) =>
    available
      .filter((t) => !selected.some((item, i) => i !== index && item?.tariffId === t.id))
      .map((t) => ({ value: t.id, label: `${t.name} (${formatRupiah(t.price)})` }))

  return (
    <Form.List name="services">
      {(fields, { add, remove }) => (
        <>
          {fields.map(({ key, name }) => (
            <div key={key} className="service-row">
              <Form.Item name={[name, 'tariffId']} rules={[{ required: true, message: 'Pilih layanan' }]}>
                <Select
                  showSearch={{ optionFilterProp: 'label' }}
                  options={optionsFor(name)}
                  placeholder="Pilih layanan"
                  aria-label="Layanan"
                  notFoundContent="Belum ada tarif"
                />
              </Form.Item>
              <Form.Item name={[name, 'quantity']} rules={[{ required: true, message: 'Isi' }]}>
                <InputNumber min={1} max={1000} precision={0} aria-label="Jumlah" style={{ width: '100%' }} />
              </Form.Item>
              <Button type="text" danger icon={<DeleteOutlined />} aria-label="Hapus layanan" onClick={() => remove(name)} />
            </div>
          ))}
          <Button size="small" className="add-row" icon={<PlusOutlined />} onClick={() => add({ quantity: 1 })}>Tambah layanan</Button>
        </>
      )}
    </Form.List>
  )
}

const serviceLines = (available, services = []) =>
  services.filter((s) => s?.tariffId && s.quantity).map((s) => ({
    quantity: s.quantity,
    price: available.find((t) => t.id === s.tariffId)?.price ?? 0,
  }))

// Total dihitung ulang di server, dan pembayaran ditolak jika hasilnya berbeda dari yang dilihat kasir.
function Total({ available, automatic }) {
  const services = Form.useWatch('services')
  return (
    <div className="bill-total">
      <span>Total</span> <strong>{formatRupiah(sum(serviceLines(available, services)) + sum(automatic))}</strong>
    </div>
  )
}

export default function PaymentForm({ bill, onClose }) {
  const navigate = useNavigate()
  const pay = bills.useSubmit('pay')
  const detail = bills.useDetail(bill.id)
  const tariffList = tariffs.useList()
  const available = tariffList.data?.items.filter((t) => t.isActive) ?? []
  const medicines = detail.data?.medicines ?? []
  const tests = detail.data?.tests ?? []
  const pendingTests = detail.data?.pendingTests ?? []
  const [skippedTests, setSkippedTests] = useState([])
  const automatic = [...medicines, ...tests.filter(({ id }) => !skippedTests.includes(id))]

  const submit = (values) =>
    pay.mutate(
      { id: bill.id, ...values, skippedTests, expectedTotal: sum(serviceLines(available, values.services)) + sum(automatic) },
      {
        onSuccess: ({ invoiceId }) => navigate(`/kasir/kuitansi/${invoiceId}`),
        onError: () => {
          detail.refetch()
          tariffList.refetch()
        },
      },
    )

  return (
    <FormModal
      width={640}
      icon={<WalletOutlined />}
      title="Pembayaran"
      description={bill.patientName}
      okText="Simpan pembayaran"
      initialValues={{ services: [{ quantity: 1 }], method: bill.paymentType === 'umum' ? 'tunai' : bill.paymentType }}
      save={pay}
      onClose={onClose}
      onSubmit={submit}
    >
      <ErrorAlert error={detail.error ?? tariffList.error} onRetry={detail.refetch} />
      {detail.data?.performed.length > 0 && (
        <Alert
          type="info"
          title="Tercatat pada kunjungan ini, pilih layanannya jika ditagih"
          description={detail.data.performed.join(', ')}
        />
      )}
      <FormSection title="Layanan"><ServiceFields available={available} /></FormSection>
      {tests.length > 0 && (
        <FormSection title="Lab dan radiologi">
          {tests.map(({ id, name, quantity, price }) => (
            <div key={id} className="bill-line">
              <Checkbox
                checked={!skippedTests.includes(id)}
                onChange={({ target }) => setSkippedTests(target.checked ? skippedTests.filter((s) => s !== id) : [...skippedTests, id])}
              >
                {name} × {quantity}
              </Checkbox>
              <span>{skippedTests.includes(id) ? 'Tidak ditagih' : formatRupiah(quantity * price)}</span>
            </div>
          ))}
        </FormSection>
      )}
      {pendingTests.length > 0 && (
        <Alert
          type="warning"
          showIcon
          title={`Hasil belum ada: ${pendingTests.join(', ')}`}
          description="Belum ikut ditagih. Tunggu hasilnya diisi agar biayanya masuk ke kuitansi ini."
          style={{ marginTop: 12 }}
        />
      )}
      {medicines.length > 0 && (
        <FormSection title="Obat">
          {medicines.map(({ name, quantity, price }) => (
            <div key={name} className="bill-line">
              <span>{name} × {quantity}</span> <span>{formatRupiah(quantity * price)}</span>
            </div>
          ))}
        </FormSection>
      )}
      {bill.prescriptionStatus === 'ordered' && (
        <Alert type="warning" showIcon title="Obat belum diserahkan farmasi." style={{ marginTop: 12 }} />
      )}
      <FormSection title="Cara bayar">
        <Form.Item name="method" rules={[{ required: true }]}>
          <Radio.Group optionType="button" options={METHOD_OPTIONS} />
        </Form.Item>
        <Form.Item noStyle dependencies={['method']}>
          {({ getFieldValue }) => ['bpjs', 'asuransi'].includes(getFieldValue('method')) && (
            <CoverageField billId={bill.id} method={getFieldValue('method')} />
          )}
        </Form.Item>
      </FormSection>
      <Total available={available} automatic={automatic} />
    </FormModal>
  )
}

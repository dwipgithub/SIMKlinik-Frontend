import { PrinterOutlined, StopOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Form, Input, Skeleton, Space } from 'antd'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import PageHeader from '../../components/PageHeader'
import { can } from '../../lib/access'
import { formatDateTime, formatNumber, formatRupiah } from '../../lib/format'
import Letterhead from '../clinic/Letterhead'
import { invoices, PAYMENT_METHODS } from './api'

function VoidForm({ id, onClose }) {
  const save = invoices.useSubmit('void')
  return (
    <FormModal
      icon={<StopOutlined />}
      title="Batalkan pembayaran"
      description="Kuitansi tetap tersimpan sebagai riwayat, dan kunjungan bisa ditagih kembali."
      okText="Batalkan pembayaran"
      cancelText="Kembali"
      save={save}
      onClose={onClose}
      onSubmit={(values) => save.mutate({ id, ...values }, { onSuccess: onClose })}
    >
      <FormSection>
        <Form.Item name="reason" label="Alasan" rules={[requiredText('Isi alasan')]}>
          <Input maxLength={255} />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

export default function InvoicePage({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [voiding, setVoiding] = useState(false)
  const { data, error, refetch } = invoices.useDetail(id)

  if (!data) return error ? <ErrorAlert error={error} onRetry={refetch} /> : <Skeleton active />

  return (
    <>
      <PageHeader
        title={`Kuitansi ${data.id}`}
        description={formatDateTime(data.paidAt)}
        actions={
          <Space wrap>
            <Button onClick={() => navigate('/kasir')}>Kembali</Button>
            {can(user, 'void-invoice') && !data.isVoid && <Button danger onClick={() => setVoiding(true)}>Batalkan</Button>}
            <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>Cetak</Button>
          </Space>
        }
      />
      <Card className="receipt">
        <Letterhead />
        {data.isVoid && <Alert type="error" showIcon title={`DIBATALKAN: ${data.voidReason}`} style={{ marginTop: 16 }} />}
        <p>
          No. {data.id}, {formatDateTime(data.paidAt)}
          <br />
          <strong>{data.patientName}</strong> ({data.medicalRecordNumber})
          <br />
          {data.unitName}, {data.practitionerName}
        </p>
        <table>
          <thead>
            <tr><th>Uraian</th><th className="number">Jumlah</th><th className="number">Harga</th><th className="number">Subtotal</th></tr>
          </thead>
          <tbody>
            {data.lines.map(({ name, quantity, price }) => (
              <tr key={name}>
                <td>{name}</td>
                <td className="number">{formatNumber(quantity)}</td>
                <td className="number">{formatNumber(price)}</td>
                <td className="number">{formatNumber(quantity * price)}</td>
              </tr>
            ))}
            <tr><th colSpan={3}>Total</th><th className="number">{formatRupiah(data.total)}</th></tr>
          </tbody>
        </table>
        <p>Dibayar dengan {PAYMENT_METHODS[data.method]}. Kasir: {data.cashierName}</p>
      </Card>
      {voiding && <VoidForm id={data.id} onClose={() => setVoiding(false)} />}
    </>
  )
}

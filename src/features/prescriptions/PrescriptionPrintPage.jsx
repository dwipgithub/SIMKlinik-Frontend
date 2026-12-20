import { PrinterOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, Skeleton, Space } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { api } from '../../api/client'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { can } from '../../lib/access'
import { formatAge, formatDate, formatNumber } from '../../lib/format'
import Letterhead from '../clinic/Letterhead'
import { describeDosage } from './dosage'

// Lembar resep untuk pasien, misalnya jika obatnya ditebus di apotek lain.
export default function PrescriptionPrintPage({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, error, refetch } = useQuery({
    queryKey: ['prescriptions', 'print', id], queryFn: () => api.get(`/prescriptions/${id}`), refetchOnWindowFocus: false,
  })
  if (!data) return error ? <ErrorAlert error={error} onRetry={refetch} /> : <Skeleton active />

  return (
    <>
      <PageHeader
        title="Resep"
        description={data.patientName}
        actions={
          <Space>
            <Button onClick={() => navigate(can(user, 'prescriptions') ? '/resep' : `/kunjungan/${id}`)}>Kembali</Button>
            <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>Cetak</Button>
          </Space>
        }
      />
      <Card className="receipt prescription-sheet">
        <Letterhead />
        {data.status === 'cancelled' && <Alert type="error" showIcon title={`DIBATALKAN: ${data.note}`} style={{ marginBottom: 12 }} />}
        <div className="prescription-head">
          <div>
            <strong>{data.practitionerName}</strong>
            {data.sipNumber && <div>SIP {data.sipNumber}</div>}
            <div>{data.unitName}</div>
          </div>
          <div>{formatDate(data.visitDate)}</div>
        </div>
        <ol className="prescription-items">
          {data.items.map((item) => (
            <li key={item.id}>
              <div><span className="rx">R/</span> <strong>{item.medicineName}</strong><span>No. {formatNumber(item.quantity)} {item.unit}</span></div>
              <p>{describeDosage(item)}</p>
            </li>
          ))}
        </ol>
        <dl className="prescription-patient">
          <div><dt>Pro</dt><dd><strong>{data.patientName}</strong> ({data.medicalRecordNumber})</dd></div>
          <div>
            <dt>Umur</dt>
            <dd>
              {formatAge(data.birthDate, data.visitDate)}, {data.gender === 'male' ? 'laki-laki' : 'perempuan'}
              {data.weight != null && `, ${data.weight.toLocaleString('id-ID')} kg`}
            </dd>
          </div>
          <div><dt>Alergi</dt><dd>{data.allergies.join(', ') || 'Tidak ada yang tercatat'}</dd></div>
        </dl>
        <div className="signature">Dokter<span>{data.practitionerName}</span></div>
      </Card>
    </>
  )
}

import { PrinterOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Alert, Button, Card, Empty, Skeleton, Space } from 'antd'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { api } from '../../api/client'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { can } from '../../lib/access'
import { formatAge, formatDate, formatDateTime } from '../../lib/format'
import { describeValue, findTest, unitOf, useCatalog } from '../catalog/api'
import Letterhead from '../clinic/Letterhead'
import { FLAGS } from './api'
import { describeReference } from './reference'

// Satuannya punya kolom sendiri.
const withoutUnit = (def) => ({ ...def, unit: undefined, unitLabel: undefined })

function TestRows({ order, test }) {
  return (
    <tbody>
      <tr className="lab-test">
        <th colSpan={5}>{test.label} <small>Spesimen diambil {formatDateTime(order.collectedAt)}</small></th>
      </tr>
      {test.items.filter(({ key }) => order.values[key] != null).map((def) => {
        const flag = order.flags[def.key]
        const reference = order.references[def.key]
        return (
          <tr key={def.key} className={flag && flag !== 'N' ? 'lab-abnormal' : undefined}>
            <td>{def.label}</td>
            <td className="pre-wrap">{describeValue(withoutUnit(def), order.values[def.key])}</td>
            <td>{unitOf(def)}</td>
            <td>{reference && describeReference(withoutUnit(def), reference)}</td>
            <td>{flag && FLAGS[flag].label}</td>
          </tr>
        )
      })}
      {order.conclusion && <tr><td colSpan={5} className="pre-wrap">Kesimpulan: {order.conclusion}</td></tr>}
    </tbody>
  )
}

// Lembar hasil lab satu kunjungan untuk dicetak dan dibawa pasien.
export default function LabReportPage({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [openedAt] = useState(() => new Date())
  const { data: catalog } = useCatalog()
  const { data, error, refetch } = useQuery({
    queryKey: ['lab-report', id], queryFn: () => api.get(`/visits/${id}/lab-report`), refetchOnWindowFocus: false,
  })
  if (!data || !catalog) return error ? <ErrorAlert error={error} onRetry={refetch} /> : <Skeleton active />

  const { orders, pending } = data
  const performers = [...new Set(orders.map(({ performerName }) => performerName))]
  const back = can(user, 'exam') ? `/kunjungan/${id}` : '/laboratorium'

  return (
    <>
      <PageHeader
        title="Hasil lab"
        description={data.patientName}
        actions={
          <Space>
            <Button onClick={() => navigate(back)}>Kembali</Button>
            <Button type="primary" icon={<PrinterOutlined />} disabled={orders.length === 0} onClick={() => window.print()}>Cetak</Button>
          </Space>
        }
      />
      {orders.length === 0 ? <Card><Empty description="Belum ada hasil lab" /></Card> : (
        <Card className="receipt report">
          <Letterhead />
          <h2>Hasil Pemeriksaan Laboratorium</h2>
          <dl className="lab-patient">
            <div><dt>Nama</dt><dd><strong>{data.patientName}</strong></dd></div>
            <div><dt>No. RM</dt><dd>{data.medicalRecordNumber}</dd></div>
            <div><dt>Tanggal lahir</dt><dd>{formatDate(data.birthDate)} ({formatAge(data.birthDate, data.visitDate)})</dd></div>
            <div><dt>Jenis kelamin</dt><dd>{data.gender === 'male' ? 'Laki-laki' : 'Perempuan'}</dd></div>
            <div><dt>Dokter pengirim</dt><dd>{data.practitionerName}, {data.unitName}</dd></div>
            <div><dt>Tanggal kunjungan</dt><dd>{formatDate(data.visitDate)}</dd></div>
          </dl>
          <div className="lab-scroll">
            <table className="lab-table">
              <thead>
                <tr><th>Pemeriksaan</th><th>Hasil</th><th>Satuan</th><th>Nilai rujukan</th><th>Keterangan</th></tr>
              </thead>
              {orders.map((order) => <TestRows key={order.id} order={order} test={findTest(catalog, 'laboratory', order.testCode)} />)}
            </table>
          </div>
          {pending.length > 0 && <Alert type="warning" title={`Belum selesai: ${pending.join(', ')}`} style={{ marginTop: 12 }} />}
          <p className="lab-note">Hasil ini perlu dibaca bersama pemeriksaan dokter. Dicetak {formatDateTime(openedAt)}.</p>
          <div className="signature">Petugas pemeriksa<span>{performers.join(', ')}</span></div>
        </Card>
      )}
    </>
  )
}

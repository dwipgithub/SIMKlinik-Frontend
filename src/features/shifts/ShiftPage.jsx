import { LockOutlined, PrinterOutlined } from '@ant-design/icons'
import { Alert, Button, Card, Skeleton, Space } from 'antd'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { formatDateTime, formatRupiah } from '../../lib/format'
import { PAYMENT_METHODS } from '../billing/api'
import Letterhead from '../clinic/Letterhead'
import { describeDifference, shifts } from './api'
import CloseShiftForm from './CloseShiftForm'
import ShiftBreakdown from './ShiftBreakdown'

// Lembar serah terima satu shift, untuk dicetak dan ditandatangani.
export default function ShiftPage({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [closing, setClosing] = useState(false)
  const { data: shift, error, refetch } = shifts.useDetail(id)
  if (!shift) return error ? <ErrorAlert error={error} onRetry={refetch} /> : <Skeleton active />
  const difference = shift.countedCash - shift.expectedCash

  return (
    <>
      <PageHeader
        title="Serah Terima Kasir"
        description={shift.userName}
        actions={
          <Space wrap>
            <Button onClick={() => navigate('/kasir')}>Ke Kasir</Button>
            <Button onClick={() => navigate('/kasir/shift')}>Riwayat shift</Button>
            {!shift.closedAt && (user.id === shift.userId || user.role === 'admin') && (
              <Button icon={<LockOutlined />} onClick={() => setClosing(true)}>Tutup shift</Button>
            )}
            <Button type="primary" icon={<PrinterOutlined />} disabled={!shift.closedAt} onClick={() => window.print()}>Cetak</Button>
          </Space>
        }
      />
      <Card className="receipt">
        <Letterhead />
        <h2>Serah Terima Kasir</h2>
        <p>
          Kasir <strong>{shift.userName}</strong>
          <br />
          {formatDateTime(shift.openedAt)} sampai {shift.closedAt ? formatDateTime(shift.closedAt) : 'sekarang (belum ditutup)'}
          {shift.closedByName && shift.closedByName !== shift.userName && <><br />Ditutup oleh {shift.closedByName}</>}
        </p>
        <ShiftBreakdown shift={shift} />
        {shift.closedAt && (
          <table className="shift-table">
            <tbody>
              <tr><td>Uang dihitung</td><td>{formatRupiah(shift.countedCash)}</td></tr>
              <tr className="shift-total"><td>Selisih</td><td>{describeDifference(difference)}{difference !== 0 && ` ${formatRupiah(Math.abs(difference))}`}</td></tr>
              <tr><td>Disetor</td><td>{formatRupiah(shift.depositedCash)}</td></tr>
              <tr><td>Ditinggal di laci</td><td>{formatRupiah(shift.countedCash - shift.depositedCash)}</td></tr>
            </tbody>
          </table>
        )}
        {shift.note && <p>Keterangan: {shift.note}</p>}
        {shift.lateVoids.length > 0 && (
          <Alert
            type="warning"
            title="Dibatalkan setelah shift ditutup"
            description={shift.lateVoids.map((v) => (
              <div key={v.id}>Kuitansi {v.id}, {PAYMENT_METHODS[v.method]} {formatRupiah(v.total)}: {v.reason} ({formatDateTime(v.voidedAt)})</div>
            ))}
          />
        )}
        {shift.closedAt && (
          <div className="shift-signatures">
            <div>Yang menyerahkan<span>{shift.userName}</span></div>
            <div>Yang menerima<span>(                              )</span></div>
          </div>
        )}
      </Card>
      {closing && <CloseShiftForm shift={shift} onClose={() => setClosing(false)} onClosed={() => setClosing(false)} />}
    </>
  )
}

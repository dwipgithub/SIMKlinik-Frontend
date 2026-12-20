import { HistoryOutlined, LockOutlined, SwapOutlined, WalletOutlined } from '@ant-design/icons'
import { Button, Space, Tag } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { formatDateTime, formatRupiah } from '../../lib/format'
import CashEntryForm from './CashEntryForm'
import CloseShiftForm from './CloseShiftForm'

// Keadaan shift kasir yang sedang masuk, di atas daftar tagihan.
export default function ShiftBar({ shift, onOpen }) {
  const navigate = useNavigate()
  const [dialog, setDialog] = useState(null) // 'entry' atau 'close'
  const isOld = shift && !dayjs(shift.openedAt).isSame(dayjs(), 'day')
  return (
    <div className="shift-bar">
      {shift ? (
        <span>
          Shift Anda sejak <strong>{formatDateTime(shift.openedAt)}</strong> {isOld && <Tag color="orange">Belum ditutup sejak kemarin</Tag>}
          <br />
          Seharusnya di laci: <strong>{formatRupiah(shift.expectedCash)}</strong>
        </span>
      ) : <span><strong>Shift belum dibuka.</strong> Buka dulu sebelum menerima pembayaran.</span>}
      <Space wrap>
        <Button icon={<HistoryOutlined />} onClick={() => navigate('/kasir/shift')}>Riwayat shift</Button>
        {shift ? (
          <>
            <Button icon={<SwapOutlined />} onClick={() => setDialog('entry')}>Kas masuk/keluar</Button>
            <Button icon={<LockOutlined />} onClick={() => setDialog('close')}>Tutup shift</Button>
          </>
        ) : <Button type="primary" icon={<WalletOutlined />} onClick={onOpen}>Buka shift</Button>}
      </Space>
      {shift && dialog === 'entry' && <CashEntryForm shift={shift} onClose={() => setDialog(null)} />}
      {shift && dialog === 'close' && (
        <CloseShiftForm shift={shift} onClose={() => setDialog(null)} onClosed={() => navigate(`/kasir/shift/${shift.id}`)} />
      )}
    </div>
  )
}

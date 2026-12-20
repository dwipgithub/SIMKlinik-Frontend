import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import { formatNumber } from '../../lib/format'

const REFRESH_MS = 60_000

const KINDS = {
  visits: { key: 'unfinished', text: 'kunjungan hari sebelumnya belum diselesaikan' },
  bills: { key: 'unpaid', text: 'tagihan hari sebelumnya belum dibayar' },
}

// Pengingat pekerjaan yang tertinggal dari hari-hari sebelumnya. Tidak tampil jika tidak ada.
export default function Reminder({ kind, onSelect }) {
  const { key, text } = KINDS[kind]
  const { data } = useQuery({ queryKey: ['reminders', kind], queryFn: () => api.get(`/reminders/${kind}`), refetchInterval: REFRESH_MS })
  if (!data?.[key]) return null
  return (
    <div className="stock-alerts">
      <button type="button" className="stock-alert is-orange" onClick={onSelect}>
        <strong>{formatNumber(data[key])}</strong> {text}
      </button>
    </div>
  )
}

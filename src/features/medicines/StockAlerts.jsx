import { formatNumber } from '../../lib/format'
import { STOCK_ALERTS, useStockAlerts } from './stock'

// Jumlah obat yang stoknya perlu diperhatikan. Tidak tampil jika semuanya aman.
export default function StockAlerts({ selected, onSelect }) {
  const { data } = useStockAlerts()
  const alerts = Object.entries(STOCK_ALERTS).filter(([key]) => data?.[key] > 0 || selected === key)
  if (!data || alerts.length === 0) return null
  return (
    <div className="stock-alerts">
      {alerts.map(([key, { label, color }]) => (
        <button
          key={key}
          type="button"
          className={`stock-alert is-${color}`}
          aria-pressed={selected === undefined ? undefined : selected === key}
          onClick={() => onSelect(key)}
        >
          <strong>{formatNumber(data[key])}</strong> obat {key === 'undated' ? 'belum diisi tanggal kedaluwarsanya' : label.toLowerCase()}
        </button>
      ))}
    </div>
  )
}

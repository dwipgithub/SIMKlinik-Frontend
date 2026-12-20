import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import { formatDate } from '../../lib/format'

// Keadaan stok yang perlu diperhatikan. Batas "segera" (90 hari) ditentukan server.
export const STOCK_ALERTS = {
  expired: { label: 'Sudah kedaluwarsa', color: 'red' },
  empty: { label: 'Habis', color: 'red' },
  low: { label: 'Menipis', color: 'orange' },
  expiring: { label: 'Segera kedaluwarsa', color: 'gold' },
  undated: { label: 'Tanggal belum diisi', color: 'orange' },
}

export const BATCH_STATUS = {
  expired: STOCK_ALERTS.expired,
  expiring: STOCK_ALERTS.expiring,
  unknown: STOCK_ALERTS.undated,
}

export const MOVEMENTS = { opening: 'Stok awal', receive: 'Barang masuk', adjust: 'Penyesuaian', dispense: 'Penyerahan resep' }

export const useStockAlerts = () => useQuery({ queryKey: ['medicines', 'alerts'], queryFn: () => api.get('/medicines/alerts') })

export const describeBatch = ({ batchNumber, expiresOn }) =>
  `${batchNumber ? `Batch ${batchNumber}` : 'Tanpa nomor batch'}${expiresOn ? `, kedaluwarsa ${formatDate(expiresOn)}` : ', tanggal belum diisi'}`

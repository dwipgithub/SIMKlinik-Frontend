import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import { createResource } from '../../api/resource'

export const visits = createResource('visits')

// Poli, ruangan, dan nakes yang aktif, untuk pilihan di form.
export const useOptions = () => useQuery({ queryKey: ['options'], queryFn: () => api.get('/options') })

export const VISIT_STATUS = {
  waiting: { label: 'Menunggu', color: 'gold' },
  in_progress: { label: 'Diperiksa', color: 'blue' },
  finished: { label: 'Selesai', color: 'green' },
  cancelled: { label: 'Dibatalkan', color: 'default' },
}

export const SERVICE_TYPES = {
  general: 'Umum',
  anc: 'Kehamilan (ANC)',
  delivery: 'Persalinan',
  pnc: 'Nifas',
  neonatal: 'Neonatus (0-28 hari)',
  child: 'Tumbuh kembang anak',
  mcu: 'MCU',
}

export const SERVICE_HINTS = {
  anc: 'Pemeriksaan ibu hamil, K1 sampai K6.',
  delivery: 'Pertolongan persalinan. Kehamilan ditutup saat kunjungan selesai.',
  pnc: 'Ibu sampai 42 hari setelah melahirkan, KF1 sampai KF4.',
  neonatal: 'Bayi sampai umur 28 hari, KN1 sampai KN3.',
  child: 'Anak di bawah 7 tahun: pertumbuhan, z-score WHO, dan SDIDTK.',
  mcu: 'Medical check up dengan resume yang bisa dicetak.',
}

export const PAYMENT_TYPES = { umum: 'Umum', bpjs: 'BPJS', asuransi: 'Asuransi' }

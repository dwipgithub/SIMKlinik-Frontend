import { Card } from 'antd'
import { useState } from 'react'
import { createResource } from '../../api/resource'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import { DEFAULT_PAGE_SIZE } from '../../components/pagination'
import PageHeader from '../../components/PageHeader'
import { formatDateTime } from '../../lib/format'
import { periodParams } from '../satusehat/api'
import PeriodFilter from '../satusehat/PeriodFilter'

const auditLogs = createResource('audit-logs')

const ACTIONS = {
  login: 'Masuk',
  login_gagal: 'Gagal masuk',
  ganti_password: 'Mengganti password',
  tambah: 'Menambah',
  ubah: 'Mengubah',
  reset_password: 'Mereset password',
  lihat: 'Melihat',
  tautkan_ihs: 'Menautkan nomor IHS',
  hasil: 'Mengisi hasil',
  koreksi: 'Mengoreksi',
  bayar: 'Menerima pembayaran',
  mulai: 'Memulai pemeriksaan',
  selesai: 'Menyelesaikan',
  batalkan: 'Membatalkan',
  ubah_stok: 'Mengubah stok',
  serahkan_obat: 'Menyerahkan obat',
  kirim_ulang: 'Mengirim ulang',
  unduh: 'Mengunduh',
  buka: 'Membuka',
  tutup: 'Menutup',
  kas: 'Mencatat kas',
}

const ENTITIES = { sesi: 'Sesi', pengguna: 'Pengguna', pasien: 'Pasien', nakes: 'Tenaga kesehatan', poli: 'Poli', ruangan: 'Ruangan',
  kunjungan: 'Kunjungan', resep: 'Resep', obat: 'Obat', alergi: 'Alergi', tarif: 'Tarif', tarif_pemeriksaan: 'Tarif pemeriksaan', hasil_lab: 'Hasil lab', hak_akses: 'Hak akses', laporan: 'Laporan', shift_kasir: 'Shift kasir', profil_klinik: 'Profil klinik', nilai_rujukan: 'Nilai rujukan lab', kuitansi: 'Kuitansi',
  permintaan_penunjang: 'Pemeriksaan penunjang', imunisasi: 'Imunisasi', kehamilan: 'Kehamilan', pengiriman_satusehat: 'Pengiriman SATUSEHAT' }

const COLUMNS = [
  { title: 'Waktu', dataIndex: 'createdAt', render: formatDateTime },
  { title: 'Pengguna', dataIndex: 'userName', render: (name) => name || '–' },
  { title: 'Aktivitas', dataIndex: 'action', render: (action) => ACTIONS[action] ?? action },
  {
    title: 'Data',
    render: (_, log) => `${ENTITIES[log.entity] ?? log.entity}${log.entityId && ` #${log.entityId}`}`,
  },
  { title: 'Keterangan', dataIndex: 'detail', render: (detail) => detail || '–' },
  { title: 'Alamat IP', dataIndex: 'ipAddress', render: (ip) => ip || '–' },
]

export default function AuditPage() {
  const [{ period, page, pageSize }, setFilter] = useState({ period: [], page: 1, pageSize: DEFAULT_PAGE_SIZE })
  const query = auditLogs.useList({ ...periodParams(period), page, pageSize })

  return (
    <>
      <PageHeader title="Riwayat Aktivitas" description="Catatan siapa melakukan apa dan kapan." />
      <ErrorAlert error={query.error} onRetry={query.refetch} />
      <Card>
        <div className="filter-bar">
          <span>Waktu aktivitas</span>
          <PeriodFilter value={period} onChange={(value) => setFilter({ period: value, page: 1, pageSize })} />
        </div>
        <DataTable
          query={query}
          columns={COLUMNS}
          emptyText={period.some(Boolean) ? 'Tidak ada aktivitas pada periode ini' : 'Belum ada aktivitas'}
          pagination={{ current: page, pageSize, onChange: (value, size) => setFilter({ period, page: value, pageSize: size }) }}
        />
      </Card>
    </>
  )
}

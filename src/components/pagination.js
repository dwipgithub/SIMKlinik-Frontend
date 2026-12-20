import { formatNumber } from '../lib/format'

export const DEFAULT_PAGE_SIZE = 20

// Setelan nomor halaman yang sama untuk semua daftar: jumlah data dan pilihan baris per halaman.
// Disembunyikan hanya jika datanya muat pada pilihan baris terkecil, agar pilihannya selalu bisa dikembalikan.
// `pagination` berisi { current, pageSize, onChange } jika halamannya diatur di luar tabel.
export const pagerProps = (total = 0, pagination) => ({
  ...pagination,
  // Mengganti jumlah baris kembali ke halaman pertama, agar daftarnya tidak melompat.
  ...(pagination?.onChange && { onChange: (page, size) => pagination.onChange(size === pagination.pageSize ? page : 1, size) }),
  total,
  showTotal: (count, [from, to]) => `${formatNumber(from)}–${formatNumber(to)} dari ${formatNumber(count)}`,
  showSizeChanger: true,
  pageSizeOptions: [DEFAULT_PAGE_SIZE, 50, 100],
  hideOnSinglePage: total <= DEFAULT_PAGE_SIZE,
})

import dayjs from 'dayjs'
import 'dayjs/locale/id'

dayjs.locale('id')

export const formatDateTime = (value) => (value ? dayjs(value).format('D MMM YYYY, HH.mm') : '–')

export const formatToday = () => dayjs().format('dddd, D MMMM YYYY')

export const formatNumber = (value) => new Intl.NumberFormat('id-ID').format(value ?? 0)

export const formatRupiah = (value) => `Rp${formatNumber(value)}`

export function greeting() {
  const hour = dayjs().hour()
  if (hour < 4 || hour >= 18) return 'Selamat malam'
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  return 'Selamat sore'
}

export const formatDate = (value) => dayjs(value).format('D MMM YYYY')

// Umur pada waktu `at`, bawaannya sekarang.
export function formatAge(birthDate, at) {
  const date = dayjs(at)
  const years = date.diff(birthDate, 'year')
  if (years >= 1) return `${years} tahun`
  const months = date.diff(birthDate, 'month')
  return months >= 1 ? `${months} bulan` : `${date.diff(birthDate, 'day')} hari`
}

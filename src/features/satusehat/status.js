export const environmentOf = (baseUrl) => {
  if (/\/\/(127\.0\.0\.1|localhost)/.test(baseUrl)) return { label: 'Simulator', color: 'orange' }
  if (baseUrl.includes('-stg')) return { label: 'Sandbox', color: 'blue' }
  return { label: 'Production', color: 'green' }
}

export const STATUS = {
  none: { label: 'Belum terkirim', color: 'default' },
  pending: { label: 'Menunggu', color: 'gold' },
  processing: { label: 'Sedang dikirim', color: 'blue' },
  sent: { label: 'Terkirim', color: 'green' },
  failed: { label: 'Gagal', color: 'red' },
}

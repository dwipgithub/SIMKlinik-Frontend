export const requiredText = (message) => ({ required: true, whitespace: true, message })

export const NIK_RULE = { pattern: /^\d{16}$/, message: 'NIK harus 16 angka' }

// Kode menjadi pengenal tetap di SATUSEHAT.
export const CODE_RULES = [
  requiredText('Isi kode'),
  { pattern: /^[A-Za-z0-9-]+$/, message: 'Gunakan huruf, angka, atau tanda hubung' },
]

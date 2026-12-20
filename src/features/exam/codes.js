// Mengubah kode standar menjadi pilihan, misalnya "J00 – Pilek, selesma".
export const codeOption = ({ code, display, localName }) => ({
  value: code,
  label: `${code} – ${localName ? `${localName} (${display})` : display}`,
})

// Kolom yang tidak diisi tidak ikut dikirim.
export const withoutEmpty = (values) => Object.fromEntries(Object.entries(values).filter(([, value]) => value != null))

export const DISCHARGES = { home: 'Atas persetujuan dokter', aadvice: 'Atas permintaan sendiri', oth: 'Lain-lain' }

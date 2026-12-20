import { unitOf } from '../catalog/api'

const format = (number) => number.toLocaleString('id-ID', { maximumFractionDigits: 4 })

// Nilai rujukan dalam bentuk teks, misalnya "12–16 g/dL" atau "Negatif atau Trace".
export function describeReference(def, { low, high, options }) {
  if (options?.length > 0) {
    return options.map((code) => def.options?.find((o) => o.code === code)?.label ?? code).join(' atau ')
  }
  const range = low != null && high != null ? `${format(low)}–${format(high)}` : low != null ? `≥ ${format(low)}` : `≤ ${format(high)}`
  return `${range} ${unitOf(def) ?? ''}`.trim()
}

// Penilaian otomatis. Aturannya sama dengan server, di internal/diagnostic/reference.go.
export function flagOf(reference, value) {
  if (!reference || value == null || value === '' || value.length === 0) return undefined
  const { low, high, options } = reference
  if (options?.length > 0) return [value].flat().every((code) => options.includes(code)) ? 'N' : 'A'
  if (low != null && value < low) return 'L'
  if (high != null && value > high) return 'H'
  return 'N'
}

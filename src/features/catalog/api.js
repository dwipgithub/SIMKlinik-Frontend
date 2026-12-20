import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { api } from '../../api/client'

// Definisi pemeriksaan dan formulir dari backend/internal/obs. Tidak berubah selama aplikasi dibuka.
export const useCatalog = () =>
  useQuery({ queryKey: ['catalog'], queryFn: () => api.get('/catalog'), staleTime: Infinity })

export const findTest = (catalog, kind, code) => catalog?.[kind].find((test) => test.code === code)

// Formulir untuk satu kunjungan, sesuai jenis layanan dan jenis kelamin pasien.
export const formsFor = (catalog, visit) =>
  catalog?.forms.filter((f) => f.services.includes(visit.serviceType) && (!f.gender || f.gender === visit.gender)) ?? []

export const babyPrefix = (number) => (number < 2 ? '' : `b${number}.`)

const isNumber = ({ type }) => type === 'quantity' || type === 'integer' || type === 'perDay'

// Semua isian satu formulir beserta keterangan, kesimpulan, dan komponennya, dengan nama simpannya.
export function fieldsOf(form, prefix = '') {
  const result = []
  for (const def of form.fields) {
    if (def.type !== 'panel') result.push([prefix + def.key, def])
    for (const component of def.components ?? []) result.push([`${prefix}${def.key}.${component.key}`, component])
    if (def.note) result.push([`${prefix}${def.key}Note`, { key: `${def.key}Note`, label: `${def.note.label} ${def.label}`, type: 'text' }])
    if (def.interpretations) {
      result.push([`${prefix}${def.key}Interp`, { key: `${def.key}Interp`, label: `Kesimpulan ${def.label}`, type: 'choice', options: def.interpretations }])
    }
  }
  return result
}

// Backend menyimpan semua nilai sebagai teks. Bentuknya di form disesuaikan dengan jenis isian.
function fromText(def, text) {
  if (isNumber(def)) return Number(text)
  switch (def.type) {
    case 'multi': return text.split(',')
    case 'date': return dayjs(text)
    case 'datetime': return dayjs(text)
    case 'time': return dayjs(text, 'HH:mm')
    case 'medicine': return text.split('\n').map((line) => ({ value: line, label: line.split('|')[1] }))
    default: return text
  }
}

function toText(def, value) {
  switch (def.type) {
    case 'multi': return value.length ? value.join(',') : null
    case 'date': return value.format('YYYY-MM-DD')
    case 'datetime': return value.toISOString().replace(/\.\d{3}Z$/, 'Z')
    case 'time': return value.format('HH:mm')
    case 'medicine': return value.length ? value.map(({ value: v }) => v).join('\n') : null
    default: return String(value).trim() || null
  }
}

export const toForm = (fields, values) =>
  Object.fromEntries(fields.filter(([name]) => values[name] != null).map(([name, def]) => [name, fromText(def, values[name])]))

export function toValues(fields, form) {
  const values = {}
  for (const [name, def] of fields) {
    const value = form[name]
    const text = value == null ? null : toText(def, value)
    if (text != null) values[name] = text
  }
  return values
}

export const unitOf = ({ unit, unitLabel }) => unitLabel ?? unit

const labelOf = (def, code) => def.options?.find((o) => o.code === code)?.label ?? code

export function describeValue(def, value) {
  switch (def.type) {
    case 'choice':
    case 'finding': return labelOf(def, value)
    case 'multi': return value.split(',').map((code) => labelOf(def, code)).join(', ')
    case 'boolean': return value === 'true' ? 'Ya' : 'Tidak'
    case 'date': return dayjs(value).format('D MMM YYYY')
    case 'datetime': return dayjs(value).format('D MMM YYYY, HH.mm')
    case 'medicine': return value.split('\n').map((line) => line.split('|')[1]).join('; ')
    case 'perDay': return `${value} batang per hari`
    case 'ratio': return `${value} ${def.unit === 'm' ? '' : unitOf(def) ?? ''}`.trim()
  }
  if (isNumber(def)) return `${Number(value).toLocaleString('id-ID', { maximumFractionDigits: 3 })} ${unitOf(def) ?? ''}`.trim()
  return value
}

// Apakah isian ini sedang berlaku menurut syarat "when"-nya.
export const isShown = (def, values, prefix = '') => !def.when || def.when.values.includes(values[prefix + def.when.key])

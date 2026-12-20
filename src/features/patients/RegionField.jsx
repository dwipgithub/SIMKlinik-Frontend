import { Cascader } from 'antd'
import { useState } from 'react'
import { api } from '../../api/client'

const LEVELS = 4 // provinsi, kabupaten/kota, kecamatan, kelurahan/desa
const SEPARATOR = ' / '

const toOptions = (items, depth) => items.map(({ code, name }) => ({ value: code, label: name, isLeaf: depth === LEVELS }))

// Kelurahan menurut kode Kemendagri dari SATUSEHAT. Nilainya { code, name }, misalnya kode 10 angka dan
// nama "DKI Jakarta / Kota Adm. Jakarta Pusat / Gambir / Cideng".
export default function RegionField({ value, onChange, ...props }) {
  const [options, setOptions] = useState(null)
  const [error, setError] = useState(null)

  const load = async (parent = '', target) => {
    try {
      const { items } = await api.get(`/regions?parent=${parent}`)
      const children = toOptions(items, parent.length / 2 + 1)
      if (target) {
        target.children = children
        setOptions((current) => [...current])
      } else {
        setOptions(children)
      }
      setError(null)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <Cascader
      {...props}
      options={options ?? []}
      onOpenChange={(open) => open && !options && load()}
      loadData={(selected) => load(selected.at(-1).value, selected.at(-1))}
      changeOnSelect={false}
      showSearch={false}
      value={value?.code ? [value.code.slice(0, 2), value.code.slice(0, 4), value.code.slice(0, 6), value.code] : undefined}
      displayRender={(labels) => (labels.every(Boolean) && labels.length === LEVELS ? labels.join(SEPARATOR) : value?.name)}
      onChange={(codes, selected) => onChange?.(codes ? { code: codes.at(-1), name: selected.map((o) => o.label).join(SEPARATOR) } : null)}
      placeholder="Pilih provinsi, kota, kecamatan, lalu kelurahan"
      notFoundContent={error ?? 'Memuat…'}
    />
  )
}

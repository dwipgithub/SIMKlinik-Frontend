import { Tag } from 'antd'
import { babyPrefix, describeValue, fieldsOf } from '../catalog/api'

const TONES = { success: 'green', info: 'blue', warning: 'orange', danger: 'red' }
export const MAX_BABIES = 5

export function DerivedTags({ items }) {
  if (!items.length) return null
  return (
    <div className="derived-list">
      {items.map(({ key, label, value, result, tone }) => (
        <Tag key={key} color={TONES[tone]} className="derived-tag">
          {label}: <strong>{value}</strong>{result && ` · ${result}`}
        </Tag>
      ))}
    </div>
  )
}

// Daftar [label, nilai] dalam dua kolom. `wide` memakai satu kolom, untuk pertanyaan yang panjang.
export function SummaryList({ rows, wide }) {
  return (
    <dl className={`summary-list${wide ? ' summary-list-wide' : ''}`}>
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="pre-wrap">{value}</dd></div>)}
    </dl>
  )
}

// Panel dengan komponen yang sama, misalnya audiometri kanan dan kiri, menjadi baris dalam satu tabel.
function PanelTable({ panels, values, prefix }) {
  const columns = panels[0].components
  return (
    <table className="summary-table">
      <thead><tr><th aria-label="Pemeriksaan" />{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
      <tbody>
        {panels.map((panel) => (
          <tr key={panel.key}>
            <th>{panel.label}</th>
            {panel.components.map((c) => {
              const value = values[`${prefix}${panel.key}.${c.key}`]
              return <td key={c.key}>{value == null ? '–' : describeValue(c, value)}</td>
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const shape = (panel) => panel.components.map((c) => c.key).join()

// Isian berurutan digabung: panel sejenis menjadi tabel, selebihnya menjadi daftar.
function blocksOf(form, values, prefix) {
  const blocks = []
  const addRows = (rows) => {
    if (!rows.length) return
    if (blocks.at(-1)?.rows) blocks.at(-1).rows.push(...rows)
    else blocks.push({ rows: [...rows] })
  }
  for (const def of form.fields) {
    const filled = fieldsOf({ fields: [def] }, prefix).filter(([name]) => values[name] != null)
    if (!filled.length) continue
    if (def.type !== 'panel') {
      addRows(filled.map(([name, d]) => [d.label, describeValue(d, values[name])]))
      continue
    }
    const isComponent = ([name]) => name.startsWith(`${prefix}${def.key}.`)
    if (filled.some(isComponent)) {
      const last = blocks.at(-1)
      if (last?.panels && shape(last.panels[0]) === shape(def)) last.panels.push(def)
      else blocks.push({ panels: [def] })
    }
    addRows(filled.filter((entry) => !isComponent(entry)).map(([name, d]) => [d.label, describeValue(d, values[name])]))
  }
  return blocks
}

// Ringkasan isian yang sudah tersimpan, untuk kunjungan yang sudah selesai dan resume MCU.
export default function FormSummary({ form, values, derived }) {
  const babies = [...Array(form.repeat ? MAX_BABIES : 1).keys()]
    .map((i) => ({ number: i + 1, prefix: babyPrefix(i + 1) }))
    .map((baby) => ({ ...baby, blocks: blocksOf(form, values, baby.prefix) }))
    .filter(({ blocks }) => blocks.length)
  if (!babies.length && !derived.length) return null
  return (
    <>
      <DerivedTags items={derived} />
      {babies.map(({ number, prefix, blocks }) => (
        <div key={number}>
          {babies.length > 1 && <strong>Bayi {number}</strong>}
          {blocks.map((block) => block.panels
            ? <PanelTable key={block.panels[0].key} panels={block.panels} values={values} prefix={prefix} />
            : <SummaryList key={block.rows[0][0]} rows={block.rows} wide={form.layout === 'questions'} />)}
        </div>
      ))}
    </>
  )
}

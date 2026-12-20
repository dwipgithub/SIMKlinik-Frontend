import { useState } from 'react'
import { formatNumber } from '../lib/format'
import DataTable from './DataTable'
import SearchInput from './SearchInput'

// Tabel dengan pencarian, untuk data master. Datanya sudah dimuat semua, jadi langsung disaring saat mengetik.
// `textOf` mengembalikan teks yang bisa dicari dari satu baris. Setiap kata yang diketik harus ada di dalamnya.
// `extra` berisi keterangan atau tombol di samping kotak pencarian.
// `pagination={false}` menampilkan semuanya dalam satu halaman.
export default function SearchTable({ query, textOf, label, placeholder, extra, emptyText, ...props }) {
  const [search, setSearch] = useState('')
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const rows = query.data?.items.filter((item) => {
    const text = textOf(item).toLowerCase()
    return words.every((word) => text.includes(word))
  })

  return (
    <>
      <div className="filter-bar">
        <SearchInput label={label} placeholder={placeholder} value={search} onChange={(event) => setSearch(event.target.value)} />
        {extra}
      </div>
      <DataTable
        query={query}
        dataSource={rows}
        emptyText={words.length > 0 ? 'Tidak ada yang cocok' : emptyText}
        {...props}
        pagination={props.pagination !== false && { ...props.pagination, total: rows?.length ?? 0 }}
      />
      {props.pagination === false && rows?.length > 0 && <p className="row-count">{formatNumber(rows.length)} data</p>}
    </>
  )
}

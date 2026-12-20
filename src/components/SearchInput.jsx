import { Input } from 'antd'

// Kotak pencarian dengan tampilan yang sama di semua halaman.
export default function SearchInput({ label, ...props }) {
  return <Input.Search allowClear enterButton="Cari" aria-label={label} className="search-input" {...props} />
}

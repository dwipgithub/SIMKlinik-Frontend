import { Empty, Table } from 'antd'
import { useRef } from 'react'
import { DEFAULT_PAGE_SIZE, pagerProps } from './pagination'

// Tabel standar untuk hasil createResource().useList(). Bisa digeser di layar kecil.
// Tanpa `pagination`, datanya dianggap sudah dimuat semua dan halamannya diatur oleh tabel sendiri.
export default function DataTable({ query, emptyText, pagination, ...props }) {
  const table = useRef(null)
  // Halaman berikutnya dibaca dari baris pertama, bukan dari posisi gulir sebelumnya.
  const scrollToTop = () => table.current?.nativeElement.querySelector('.ant-table-content')?.scrollTo({ top: 0 })

  return (
    <Table
      ref={table}
      onChange={scrollToTop}
      rowKey="id"
      dataSource={query.data?.items}
      loading={query.isPending}
      scroll={{ x: 'max-content' }}
      locale={{ emptyText: <Empty description={emptyText} /> }}
      pagination={pagination !== false && {
        defaultPageSize: DEFAULT_PAGE_SIZE, ...pagerProps(pagination?.total ?? query.data?.total, pagination),
      }}
      {...props}
    />
  )
}

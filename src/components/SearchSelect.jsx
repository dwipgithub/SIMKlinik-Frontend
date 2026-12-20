import { useQuery } from '@tanstack/react-query'
import { Select } from 'antd'
import { useState } from 'react'
import { api } from '../api/client'
import { useDebounced } from '../lib/useDebounced'

// Pilihan yang dicari di server. Nilainya { value, label }, atau daftarnya jika mode="multiple".
// `minLength` adalah jumlah huruf minimal sebelum data dicari.
export default function SearchSelect({ path, params, toOption, minLength = 0, ...props }) {
  const [text, setText] = useState('')
  const search = useDebounced(text)

  const { data, isFetching, isError, error } = useQuery({
    queryKey: [path, 'select', params, search],
    queryFn: () => api.get(`/${path}?${new URLSearchParams({ ...params, search })}`),
    placeholderData: (previous) => previous,
    enabled: search.trim().length >= minLength,
  })

  const tooShort = text.trim().length < minLength
  const emptyText = tooShort
    ? `Ketik minimal ${minLength} huruf`
    : isError
      ? (error?.message ?? 'Pencarian gagal')
      : 'Tidak ditemukan'
  return (
    <Select
      labelInValue
      showSearch={{ filterOption: false, onSearch: setText }}
      options={tooShort ? [] : data?.items.map(toOption)}
      loading={isFetching}
      notFoundContent={isFetching ? 'Mencari…' : emptyText}
      {...props}
    />
  )
}

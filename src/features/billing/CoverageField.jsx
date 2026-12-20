import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, App, Button, Empty, Radio, Space, Spin, Tag, Typography } from 'antd'
import { useState } from 'react'
import { api } from '../../api/client'

// Data uji SATUSEHAT tidak selalu memberi tipe PUBLICPOL untuk BPJS, jadi nama penjamin juga dilihat.
const isBPJS = (c) => c.type === 'PUBLICPOL' || /BPJS|JAMINAN SOSIAL/i.test(c.insurerName)

// Kepesertaan BPJS atau asuransi pasien, diambil dari SATUSEHAT. Data ini dikirim oleh penjamin, bukan klinik.
export default function CoverageField({ billId, method }) {
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState(false)
  const status = useQuery({ queryKey: ['bills', billId, 'insurance'], queryFn: () => api.get(`/bills/${billId}/insurance`) })
  const coverages = useQuery({
    queryKey: ['bills', billId, 'coverages'],
    queryFn: () => api.get(`/bills/${billId}/coverages`),
    enabled: search,
    retry: false,
  })
  const select = useMutation({
    mutationFn: (coverageId) => api.put(`/bills/${billId}/coverage`, { coverageId }),
    onSuccess: () => {
      message.success('Penjamin dipilih.')
      setSearch(false)
      queryClient.invalidateQueries({ queryKey: ['bills', billId] })
    },
    onError: (error) => message.error(error.message),
  })

  const chosen = status.data?.coverage
  // Semua kepesertaan aktif ditampilkan; yang cocok dengan cara bayar diletakkan di atas.
  const wanted = (c) => (method === 'bpjs') === isBPJS(c)
  const items = [...(coverages.data?.items ?? [])].sort((x, y) => wanted(y) - wanted(x))

  return (
    <div className="coverage-box">
      <Space wrap style={{ justifyContent: 'space-between', width: '100%' }}>
        <strong>Penjamin di SATUSEHAT</strong>
        <Button size="small" onClick={() => setSearch(true)} loading={coverages.isFetching}>
          {chosen ? 'Ganti' : 'Cari kepesertaan'}
        </Button>
      </Space>
      {chosen && !search && (
        <p style={{ margin: '8px 0 0' }}>
          {chosen.insurerName} <Tag>{isBPJS(chosen) ? 'BPJS' : 'Asuransi'}</Tag>
          <br />
          <Typography.Text type="secondary">Nomor peserta {chosen.subscriberId}{chosen.className && `, ${chosen.className}`}</Typography.Text>
        </p>
      )}
      {!chosen && !search && (
        <Typography.Paragraph type="secondary" style={{ margin: '8px 0 0' }}>
          {method === 'asuransi'
            ? 'Wajib dipilih. Eligibilitas dan klaim dikirim ke asuransi lewat SATUSEHAT.'
            : 'Disarankan, agar akun tagihan pasien merujuk kepesertaan BPJS.'}
        </Typography.Paragraph>
      )}
      {search && coverages.isFetching && <Spin style={{ display: 'block', margin: 12 }} />}
      {search && coverages.error && <Alert type="warning" showIcon title={coverages.error.message} style={{ marginTop: 8 }} />}
      {search && coverages.data && (items.length === 0
        ? <Empty description="Tidak ada kepesertaan aktif di SATUSEHAT" />
        : (
          <Radio.Group className="coverage-list" onChange={(e) => select.mutate(e.target.value)} disabled={select.isPending}>
            {items.map((c) => (
              <Radio key={c.id} value={c.id}>
                {c.insurerName} <Tag>{isBPJS(c) ? 'BPJS' : 'Asuransi'}</Tag>
                <br />
                <Typography.Text type="secondary">{c.subscriberId}{c.className && ` · ${c.className}`}</Typography.Text>
              </Radio>
            ))}
          </Radio.Group>
        ))}
    </div>
  )
}

import { PictureOutlined } from '@ant-design/icons'
import { App, Button, Space, Tag, Typography } from 'antd'
import { orders } from './api'

// Nomor aksesi dan status gambar DICOM untuk permintaan radiologi.
// Gambar dikirim alat radiologi lewat DICOM Router, bukan lewat SIMKlinik.
export default function ImageStatus({ order, canCheck }) {
  const { message } = App.useApp()
  const check = orders.useAction('images')
  if (order.kind !== 'radiology') return null
  return (
    <Space wrap style={{ margin: '4px 0 12px' }}>
      <Typography.Text>
        Nomor aksesi <Typography.Text strong copyable>{order.accession}</Typography.Text>
      </Typography.Text>
      {order.hasImages
        ? <Tag color="green" icon={<PictureOutlined />}>Gambar DICOM tertaut</Tag>
        : <Tag>Gambar belum ada</Tag>}
      {canCheck && !order.hasImages && order.status !== 'cancelled' && (
        <Button
          size="small"
          loading={check.isPending}
          onClick={() => check.mutate(order.id, {
            onSuccess: () => message.success('Gambar ditemukan dan sudah ditautkan ke hasil.'),
            onError: (error) => message.warning(error.message, 6),
          })}
        >
          Cek gambar
        </Button>
      )}
    </Space>
  )
}

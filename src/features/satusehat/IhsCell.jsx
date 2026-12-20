import { Button, Typography } from 'antd'

export default function IhsCell({ item, lookup, loadingId }) {
  if (item.ihsNumber) return <Typography.Text copyable>{item.ihsNumber}</Typography.Text>
  if (!item.nik) return <Typography.Text type="secondary">NIK belum ada</Typography.Text>
  if (!lookup) return <Typography.Text type="secondary">Belum tertaut</Typography.Text>
  return <Button size="small" loading={loadingId === item.id} onClick={() => lookup(item.id)}>Cari nomor IHS</Button>
}

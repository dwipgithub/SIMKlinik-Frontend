import { App, Button, Tag, Tooltip } from 'antd'
import { STATUS } from './status'

// Status kirim satu data, dengan tombol kirim jika diperlukan.
export default function SyncCell({ sync, onSync, loading }) {
  const { message } = App.useApp()
  const { label, color } = STATUS[sync.status]
  const canSend = sync.status === 'none' || sync.status === 'failed'

  return (
    <>
      <Tooltip title={sync.error || (sync.satusehatId && `ID SATUSEHAT: ${sync.satusehatId}`)}>
        <Tag color={color} tabIndex={0}>{label}</Tag>
      </Tooltip>
      {canSend && (
        <Button
          type="link"
          size="small"
          loading={loading}
          onClick={() =>
            onSync({
              onSuccess: () => message.success('Data masuk ke antrean pengiriman.'),
              onError: (error) => message.error(error.message),
            })
          }
        >
          {sync.status === 'failed' ? 'Kirim ulang' : 'Kirim'}
        </Button>
      )}
    </>
  )
}

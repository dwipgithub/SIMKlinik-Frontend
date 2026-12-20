import { Alert } from 'antd'

export default function SetupNotice() {
  return (
    <Alert
      type="info"
      showIcon
      style={{ marginBottom: 12 }}
      title="SATUSEHAT belum terhubung"
      description={
        <>
          Isi Organization ID, Client ID, dan Client Secret di berkas <code>backend/.env</code>, lalu jalankan ulang API
          dan worker. Selama belum diisi, data tetap aman di antrean.
        </>
      }
    />
  )
}

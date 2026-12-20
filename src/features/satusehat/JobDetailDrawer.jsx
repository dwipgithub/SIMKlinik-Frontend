import { Drawer, Empty, Skeleton, Tag, Timeline, Typography } from 'antd'
import ErrorAlert from '../../components/ErrorAlert'
import { formatDateTime } from '../../lib/format'
import { useJobDetail } from './api'

function prettyJson(text) {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}

export default function JobDetailDrawer({ job, onClose }) {
  const { data, isPending, error, refetch } = useJobDetail(job?.id)

  return (
    <Drawer title={job && `${job.resourceType} #${job.localId}`} size={640} open={Boolean(job)} onClose={onClose}>
      <ErrorAlert error={error} onRetry={refetch} />
      {isPending && !error && <Skeleton active />}
      {data && (
        <>
          <Typography.Title level={5}>Riwayat percobaan</Typography.Title>
          {data.logs.length === 0 && <Empty description={job?.status === 'sent' ? 'Catatan percobaan dihapus otomatis 90 hari setelah berhasil terkirim' : 'Belum pernah dikirim'} />}
          <Timeline
            items={data.logs.map((log) => ({
              key: log.id,
              color: log.error ? 'red' : 'green',
              content: (
                <>
                  <div>
                    <strong>{log.error ? 'Gagal' : 'Berhasil'}</strong> <Tag>{log.method}</Tag>
                    {log.httpStatus > 0 && <Tag>HTTP {log.httpStatus}</Tag>}
                  </div>
                  <Typography.Text type="secondary">
                    {formatDateTime(log.createdAt)} · {log.durationMs} ms
                  </Typography.Text>
                  {log.error && <p>{log.error}</p>}
                  {log.response && (
                    <details>
                      <summary>Lihat jawaban SATUSEHAT</summary>
                      <pre className="code-block">{prettyJson(log.response)}</pre>
                    </details>
                  )}
                </>
              ),
            }))}
          />
          <Typography.Title level={5}>Data yang dikirim</Typography.Title>
          <pre className="code-block">{JSON.stringify(data.payload, null, 2)}</pre>
        </>
      )}
    </Drawer>
  )
}

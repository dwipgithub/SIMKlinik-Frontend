import { CheckCircleFilled, ClockCircleFilled, CloseCircleFilled } from '@ant-design/icons'
import { Card, Empty, Skeleton } from 'antd'
import { formatNumber } from '../../lib/format'
import { resourceLabel } from './resources'

// Jumlah pengiriman per jenis data. Yang ada gagalnya tampil paling depan (diurutkan server).
export default function ResourceTiles({ resources, selected, onSelect }) {
  return (
    <Card title="Per jenis data" style={{ marginBottom: 8 }}>
      {!resources && <Skeleton active title={false} />}
      {resources?.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Tidak ada pengiriman pada periode ini" />}
      <div className="resource-tiles">
        {resources?.map(({ resourceType, counts, total }) => {
          const waiting = counts.pending + counts.processing
          return (
            <button
              key={resourceType}
              type="button"
              className={`resource-tile${counts.failed > 0 ? ' has-failed' : ''}`}
              aria-pressed={selected === undefined ? undefined : selected === resourceType}
              onClick={() => onSelect(resourceType)}
            >
              <span className="resource-name">{resourceLabel(resourceType)}<small>{resourceType}</small></span>
              <strong>{formatNumber(total)}</strong>
              <span className="resource-counts">
                {counts.sent > 0 && <span className="is-sent"><CheckCircleFilled /> {formatNumber(counts.sent)} terkirim</span>}
                {waiting > 0 && <span className="is-waiting"><ClockCircleFilled /> {formatNumber(waiting)} menunggu</span>}
                {counts.failed > 0 && <span className="is-failed"><CloseCircleFilled /> {formatNumber(counts.failed)} gagal</span>}
              </span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}

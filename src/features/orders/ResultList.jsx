import { Tag } from 'antd'
import { describeValue } from '../catalog/api'
import { FLAGS } from './api'
import { describeReference } from './reference'

// Hasil satu permintaan dalam bentuk daftar.
export default function ResultList({ order, test }) {
  return (
    <>
      <dl className="patient-banner" style={{ margin: '8px 0' }}>
        {test.items.filter(({ key }) => order.values[key] != null).map((def) => (
          <div key={def.key}>
            <dt>{def.label}</dt>
            <dd className="pre-wrap">
              {describeValue(def, order.values[def.key])}{' '}
              {order.flags[def.key] && <Tag color={FLAGS[order.flags[def.key]].color}>{FLAGS[order.flags[def.key]].label}</Tag>}
              {order.references[def.key] && (
                <small className="reference">Rujukan {describeReference(def, order.references[def.key])}</small>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {order.conclusion && <div className="pre-wrap">Kesimpulan: {order.conclusion}</div>}
    </>
  )
}

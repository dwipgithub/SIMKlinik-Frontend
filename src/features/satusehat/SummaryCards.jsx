import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, SyncOutlined } from '@ant-design/icons'
import { Card, Col, Row, Statistic } from 'antd'
import { formatNumber } from '../../lib/format'
import { STATUS } from './status'

const CARDS = [
  { status: 'sent', icon: <CheckCircleOutlined />, color: '#15803d' },
  { status: 'pending', icon: <ClockCircleOutlined />, color: '#a16207' },
  { status: 'processing', icon: <SyncOutlined />, color: '#1d4ed8' },
  { status: 'failed', icon: <CloseCircleOutlined />, color: '#b91c1c' },
]

export default function SummaryCards({ counts, loading }) {
  return (
    <Row gutter={[8, 8]} style={{ marginBottom: 8 }}>
      {CARDS.map(({ status, icon, color }) => (
        <Col key={status} xs={12} lg={6}>
          <Card>
            <Statistic
              title={STATUS[status].label}
              value={counts?.[status]}
              formatter={formatNumber}
              loading={loading}
              prefix={<span style={{ color, marginRight: 6 }}>{icon}</span>}
              styles={{ content: { fontWeight: 700 } }}
            />
          </Card>
        </Col>
      ))}
    </Row>
  )
}

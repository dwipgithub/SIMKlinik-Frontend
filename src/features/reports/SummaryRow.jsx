import { Card, Col, Row, Statistic } from 'antd'

// Angka utama laporan: [[judul, nilai, format], ...].
export default function SummaryRow({ items }) {
  return (
    <Row gutter={[8, 8]} style={{ marginBottom: 8 }}>
      {items.map(([title, value, format]) => (
        <Col key={title} xs={12} lg={6}>
          <Card><Statistic title={title} value={value} formatter={format} styles={{ content: { fontWeight: 700 } }} /></Card>
        </Col>
      ))}
    </Row>
  )
}

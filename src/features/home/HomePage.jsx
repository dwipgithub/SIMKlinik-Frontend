import { Card, Col, Empty, Row } from 'antd'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import { can } from '../../lib/access'
import { formatToday, greeting } from '../../lib/format'
import { shortcutsFor } from '../../routes'
import StockAlerts from '../medicines/StockAlerts'
import Reminder from '../reminders/Reminder'
import { monitorUrl, useSummary } from '../satusehat/api'
import PeriodFilter from '../satusehat/PeriodFilter'
import ResourceTiles from '../satusehat/ResourceTiles'
import SetupNotice from '../satusehat/SetupNotice'
import SummaryCards from '../satusehat/SummaryCards'

function SatusehatOverview() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState([])
  const { data, isPending, error, refetch } = useSummary(period)
  return (
    <>
      <ErrorAlert error={error} onRetry={refetch} />
      {data?.configured === false && <SetupNotice />}
      <div className="page-header" style={{ marginBottom: 12 }}>
        <strong style={{ fontSize: 17 }}>Pengiriman ke SATUSEHAT</strong>
        <Link to="/satusehat">Lihat semua</Link>
      </div>
      <div className="filter-bar">
        <span>Periode data dibuat</span>
        <PeriodFilter value={period} onChange={setPeriod} />
      </div>
      <SummaryCards counts={data?.counts} loading={isPending} />
      <ResourceTiles resources={data?.resources} onSelect={(resource) => navigate(monitorUrl(resource, period))} />
    </>
  )
}

function QuickLinks({ user }) {
  const routes = shortcutsFor(user)
  if (routes.length === 0) return <Card><Empty description="Belum ada modul pelayanan untuk peran Anda." /></Card>
  return (
    <Row gutter={[8, 8]}>
      {routes.map(({ path, label, icon }) => (
        <Col key={path} xs={24} sm={12} lg={8}>
          <Link to={path}><Card hoverable><strong>{icon} {label}</strong></Card></Link>
        </Col>
      ))}
    </Row>
  )
}

export default function HomePage({ user }) {
  const navigate = useNavigate()
  return (
    <>
      <section className="welcome">
        <p>{formatToday()}</p>
        <h1>{greeting()}, {user.fullName}</h1>
        <p>Semoga pelayanan hari ini berjalan lancar.</p>
      </section>
      {(user.role !== 'admin' || !can(user, 'satusehat')) && <QuickLinks user={user} />}
      {can(user, 'visits') && <Reminder kind="visits" onSelect={() => navigate('/kunjungan?tertinggal')} />}
      {can(user, 'cashier') && <Reminder kind="bills" onSelect={() => navigate('/kasir?tertinggal')} />}
      {can(user, 'medicines') && <StockAlerts onSelect={(stock) => navigate(`/obat?stok=${stock}`)} />}
      {can(user, 'satusehat') && <SatusehatOverview />}
    </>
  )
}

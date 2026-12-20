import { App, Button, Card, Col, Empty, Row, Skeleton, Space, Tag } from 'antd'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { formatAge, formatDate, formatDateTime } from '../../lib/format'
import OrdersCard from '../orders/OrdersCard'
import ImmunizationCard from '../services/ImmunizationCard'
import EpisodeCard from '../services/EpisodeCard'
import PregnancyCard from '../services/PregnancyCard'
import ServiceForms from '../services/ServiceForms'
import { PAYMENT_TYPES, VISIT_STATUS, visits } from '../visits/api'
import AllergyCard from './AllergyCard'
import ExamForm from './ExamForm'
import ExamSummary from './ExamSummary'
import VitalsCard from './VitalsCard'

function PatientBanner({ visit }) {
  const facts = [
    ['No. RM', visit.medicalRecordNumber],
    ['Umur', formatAge(visit.birthDate)],
    ['Jenis kelamin', visit.gender === 'male' ? 'Laki-laki' : 'Perempuan'],
    ['Poli', `${visit.unitName}, ${visit.locationName}`],
    ['Dokter', visit.practitionerName],
    ['Pembayaran', PAYMENT_TYPES[visit.paymentType]],
    ['Keluhan', visit.complaint || '–'],
  ]
  return (
    <Card>
      <dl className="patient-banner" style={{ margin: 0 }}>
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </Card>
  )
}

function History({ items }) {
  return (
    <Card title="Riwayat kunjungan">
      {items.length === 0 && <Empty description="Kunjungan pertama" />}
      {items.map(({ id, visitDate, unitName, practitionerName, diagnoses }) => (
        <div key={id} style={{ marginBottom: 16 }}>
          <Link to={`/kunjungan/${id}`}><strong>{formatDate(visitDate)}</strong></Link>
          <div>{unitName}, {practitionerName}</div>
          {diagnoses.map(({ code, display }) => <div key={code}>{code} {display}</div>)}
        </div>
      ))}
    </Card>
  )
}

function Amendments({ items }) {
  return (
    <Card title="Riwayat koreksi" style={{ marginTop: 16 }}>
      {items.map(({ id, reason, userName, createdAt }) => (
        <div key={id} style={{ marginBottom: 8 }}>
          <strong>{reason}</strong>
          <div>{userName}, {formatDateTime(createdAt)}</div>
        </div>
      ))}
    </Card>
  )
}

function Exam({ id, user }) {
  const { message } = App.useApp()
  const { data, error, refetch } = visits.useDetail(id)
  const start = visits.useAction('start')
  const [amending, setAmending] = useState(false)
  const [unsaved, setUnsaved] = useState(() => new Set())
  const navigate = useNavigate()

  if (!data) return error ? <ErrorAlert error={error} onRetry={refetch} /> : <Skeleton active />

  const { visit, vitals, exam, allergies, history, amendments, orders, values, defaults, derived, immunizations, pregnancy, episode } = data
  const isDoctor = user.role === 'dokter'
  const closed = visit.status === 'finished' || visit.status === 'cancelled'
  const status = VISIT_STATUS[visit.status]

  return (
    <div className="exam-page">
      <PageHeader
        title={<>{visit.patientName} <Tag color={status.color} style={{ verticalAlign: 'middle' }}>{status.label}</Tag></>}
        description={`Antrean ${visit.queueNumber}, ${formatDate(visit.visitDate)}`}
        actions={
          visit.serviceType === 'mcu' && visit.status === 'finished' ? (
            <Link to={`/kunjungan/${visit.id}/mcu`}>Cetak resume MCU</Link>
          ) : visit.serviceType === 'delivery' && visit.status === 'finished' ? (
            <Button onClick={() => navigate(`/pasien?ibu=${visit.patientId}&lahir=${encodeURIComponent(values.deliveredAt ?? '')}`)}>
              Daftarkan bayi
            </Button>
          ) : isDoctor && visit.status === 'waiting' && (
            <Button
              type="primary"
              size="large"
              loading={start.isPending}
              onClick={() => start.mutate(visit.id, { onError: (e) => message.error(e.message) })}
            >
              Mulai pemeriksaan
            </Button>
          )
        }
      />
      <PatientBanner visit={visit} />
      <Row gutter={8}>
        <Col xs={24} xl={17}>
          <AllergyCard visitId={visit.id} items={allergies} readOnly={closed} />
          {/* Form dimuat ulang jika perawat menyimpan nilai baru. */}
          {!amending && (
            <VitalsCard key={JSON.stringify(vitals)} visitId={visit.id} vitals={vitals} readOnly={closed} />
          )}
          <PregnancyCard key={`${pregnancy?.id}-${visit.visitCode}`} visit={visit} pregnancy={pregnancy} readOnly={closed} />
          <EpisodeCard key={`${episode?.id}-${visit.visitCode}`} visit={visit} episode={episode} readOnly={closed} />
          <ServiceForms
            visit={visit}
            values={values}
            defaults={defaults}
            derived={derived ?? []}
            readOnly={closed}
            unsaved={unsaved}
            onUnsavedChange={setUnsaved}
          />
          <OrdersCard visitId={visit.id} items={orders} canOrder={isDoctor && visit.status === 'in_progress'} />
          <ImmunizationCard visit={visit} user={user} items={immunizations} />
          {isDoctor && visit.status === 'in_progress' && <ExamForm visitId={visit.id} exam={exam} unsaved={unsaved} suggested={Object.keys(defaults ?? {}).some((k) => values[k] == null)} />}
          {amending && (
            <ExamForm amending visitId={visit.id} exam={exam} vitals={vitals} onClose={() => setAmending(false)} />
          )}
          {!amending && (closed || (!isDoctor && visit.status === 'in_progress')) && (
            <ExamSummary
              exam={exam}
              closed={closed}
              action={visit.status === 'finished' && (
                <Space>
                  {exam.prescriptions.length > 0 && <Button onClick={() => navigate(`/resep/${visit.id}`)}>Cetak resep</Button>}
                  {isDoctor && <Button onClick={() => setAmending(true)}>Koreksi</Button>}
                </Space>
              )}
            />
          )}
          {amendments.length > 0 && <Amendments items={amendments} />}
        </Col>
        <Col xs={24} xl={7}><History items={history} /></Col>
      </Row>
    </div>
  )
}

export default function ExamPage({ user }) {
  const { id } = useParams()
  return <Exam key={id} id={id} user={user} />
}

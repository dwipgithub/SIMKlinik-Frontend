import { PrinterOutlined } from '@ant-design/icons'
import { Button, Card, Skeleton, Space } from 'antd'
import { useNavigate, useParams } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { formatAge, formatDate } from '../../lib/format'
import { describeValue, fieldsOf, findTest, formsFor, useCatalog } from '../catalog/api'
import Letterhead from '../clinic/Letterhead'
import { VITALS } from '../exam/vitals'
import ResultList from '../orders/ResultList'
import FormSummary, { SummaryList } from '../services/FormSummary'
import { visits } from '../visits/api'

const CONCLUSION = 'mcuConclusion'

// Resume MCU yang bisa dicetak untuk pasien.
export default function McuReportPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, error, refetch } = visits.useDetail(id)
  const { data: catalog } = useCatalog()
  if (!data || !catalog) return error ? <ErrorAlert error={error} onRetry={refetch} /> : <Skeleton active />

  const { visit, vitals, exam, values, derived, orders } = data
  const results = orders.filter(({ status }) => status === 'completed')
  const measured = VITALS.filter(({ name }) => vitals[name] != null)
    .map(({ label, name, unit }) => [label, `${vitals[name].toLocaleString('id-ID')} ${unit}`])

  // Kesimpulan ditaruh paling atas karena itu yang pertama dicari pembaca.
  const forms = formsFor(catalog, visit)
  const conclusion = forms.find(({ key }) => key === CONCLUSION)
  const rows = [
    ...(conclusion ? fieldsOf(conclusion) : [])
      .filter(([name]) => values[name] != null)
      .map(([name, def]) => [def.label, describeValue(def, values[name])]),
    ['Diagnosis', exam.diagnoses.map(({ code, display }) => `${code} ${display}`).join('; ')],
    ['Kesimpulan dokter', exam.assessment || '–'],
    ['Saran', exam.plan || '–'],
  ]

  return (
    <>
      <PageHeader
        title="Resume MCU"
        description={visit.patientName}
        actions={
          <Space>
            <Button onClick={() => navigate(`/kunjungan/${id}`)}>Kembali</Button>
            <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>Cetak</Button>
          </Space>
        }
      />
      <Card className="receipt report">
        <Letterhead />
        <h2>Resume Medical Check Up</h2>
        <p>
          <strong>{visit.patientName}</strong> ({visit.medicalRecordNumber}), {visit.gender === 'male' ? 'laki-laki' : 'perempuan'},{' '}
          {formatAge(visit.birthDate)}
          <br />
          Diperiksa {formatDate(visit.visitDate)} oleh {visit.practitionerName}
        </p>
        <table>
          <tbody>{rows.map(([label, value]) => <tr key={label}><th>{label}</th><td>{value}</td></tr>)}</tbody>
        </table>
        {measured.length > 0 && <section className="report-section"><h3>Tanda vital</h3><SummaryList rows={measured} /></section>}
        {forms.filter(({ key }) => key !== CONCLUSION).map((form) => (
          <section key={form.key} className="report-section">
            <h3>{form.title}</h3>
            <FormSummary form={form} values={values} derived={(derived ?? []).filter((d) => d.form === form.key)} />
          </section>
        ))}
        {results.map((order) => {
          const test = findTest(catalog, order.kind, order.testCode)
          return <section key={order.id} className="report-section"><h3>{test.label}</h3><ResultList order={order} test={test} /></section>
        })}
        <div className="signature">Dokter pemeriksa<span>{visit.practitionerName}</span></div>
      </Card>
    </>
  )
}

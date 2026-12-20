import { Card, Descriptions } from 'antd'
import { DISCHARGES } from './codes'
import { describeDosage } from '../prescriptions/dosage'

const codes = (items) => items.map(({ code, display }) => <div key={code}><strong>{code}</strong> {display}</div>)

// Rekam medis yang sudah dikunci, atau yang dilihat oleh perawat.
export default function ExamSummary({ exam, closed, action }) {
  const items = [
    ['Subjektif', exam.subjective],
    ['Objektif', exam.objective],
    ['Asesmen', exam.assessment],
    ['Rencana', exam.plan],
    ['Diagnosis', exam.diagnoses.length > 0 && codes(exam.diagnoses)],
    ['Tindakan', exam.procedures.length > 0 && codes(exam.procedures)],
    [
      'Resep',
      exam.prescriptions.length > 0 &&
        exam.prescriptions.map((item) => (
          <div key={item.id}><strong>{item.medicineName}</strong>, {item.quantity} {item.unit} – {describeDosage(item)}</div>
        )),
    ],
    ...(closed ? [['Cara pulang', DISCHARGES[exam.discharge]]] : []),
  ]
  return (
    <Card title="Hasil pemeriksaan" extra={action}>
      <Descriptions
        column={1}
        bordered
        size="small"
        items={items.map(([label, value]) => ({ key: label, label, children: <div className="pre-wrap">{value || '–'}</div> }))}
      />
    </Card>
  )
}

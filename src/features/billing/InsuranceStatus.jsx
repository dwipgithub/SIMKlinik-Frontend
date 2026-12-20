import { SafetyCertificateOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { Alert, Descriptions, Modal, Spin, Tag } from 'antd'
import { api } from '../../api/client'
import ModalHeading from '../../components/ModalHeading'

const OUTCOMES = {
  complete: { color: 'green', label: 'Selesai diproses' },
  queued: { color: 'gold', label: 'Dalam antrean' },
  partial: { color: 'orange', label: 'Sebagian' },
  error: { color: 'red', label: 'Ditolak' },
}

function Answer({ sent, answer }) {
  if (!sent) return <Tag>Belum terkirim ke SATUSEHAT</Tag>
  if (!answer) return <Tag color="gold">Terkirim, menunggu jawaban asuransi</Tag>
  const outcome = OUTCOMES[answer.outcome] ?? { label: answer.outcome }
  return <><Tag color={outcome.color}>{outcome.label}</Tag> {answer.disposition}</>
}

// Jawaban asuransi atas eligibilitas dan klaim. Asuransi mengirimnya ke SATUSEHAT setelah memproses.
export default function InsuranceStatus({ bill, onClose }) {
  const status = useQuery({
    queryKey: ['bills', bill.id, 'insurance', 'check'],
    queryFn: () => api.get(`/bills/${bill.id}/insurance?check=1`),
    retry: false,
  })
  const data = status.data
  return (
    <Modal open title={<ModalHeading icon={<SafetyCertificateOutlined />} title="Status klaim" description={bill.patientName} />} footer={null} onCancel={onClose}>
      {status.isPending && <Spin style={{ display: 'block', margin: 24 }} />}
      {status.error && <Alert type="warning" showIcon title={status.error.message} />}
      {data && !data.coverage && <Alert type="info" showIcon title="Kunjungan ini tidak memakai penjamin dari SATUSEHAT." />}
      {data?.coverage && (
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Penjamin">{data.coverage.insurerName}</Descriptions.Item>
          <Descriptions.Item label="Nomor peserta">{data.coverage.subscriberId}</Descriptions.Item>
          {bill.method === 'bpjs'
            ? <Descriptions.Item label="Klaim">Tidak ada klaim per kunjungan, karena BPJS di klinik pratama dibayar kapitasi.</Descriptions.Item>
            : (
              <>
                <Descriptions.Item label="Eligibilitas"><Answer sent={data.sent.CoverageEligibilityRequest} answer={data.eligibility} /></Descriptions.Item>
                <Descriptions.Item label="Klaim"><Answer sent={data.sent.Claim} answer={data.claim} /></Descriptions.Item>
              </>
            )}
        </Descriptions>
      )}
    </Modal>
  )
}

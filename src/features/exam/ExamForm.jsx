import { App, Button, Card, Form, Input, Radio, Space } from 'antd'
import { useEffect, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router'
import ErrorAlert from '../../components/ErrorAlert'
import { requiredText } from '../../components/formRules'
import SearchSelect from '../../components/SearchSelect'
import { medicineOption } from '../medicines/api'
import { visits } from '../visits/api'
import { codeOption, DISCHARGES, withoutEmpty } from './codes'
import PrescriptionFields from './PrescriptionFields'
import { VitalsFields } from './VitalsCard'

const NOTES = [
  { name: 'subjective', label: 'Subjektif', placeholder: 'Keluhan dan riwayat penyakit' },
  { name: 'objective', label: 'Objektif', placeholder: 'Hasil pemeriksaan fisik' },
  { name: 'assessment', label: 'Asesmen', placeholder: 'Penilaian klinis' },
  { name: 'plan', label: 'Rencana', placeholder: 'Terapi, edukasi, dan kontrol' },
]

const toFormValues = (exam) => ({
  ...exam,
  diagnoses: exam.diagnoses.map(codeOption),
  procedures: exam.procedures.map(codeOption),
  prescriptions: exam.prescriptions.map((item) => ({
    ...item,
    medicineId: medicineOption({ ...item, id: item.medicineId, name: item.medicineName }),
  })),
})

const toRequest = ({ diagnoses = [], procedures = [], prescriptions = [], ...notes }) => ({
  ...notes,
  diagnoses: diagnoses.map(({ value }) => value),
  procedures: procedures.map(({ value }) => value),
  prescriptions: prescriptions.map((item) => ({ ...item, medicineId: item.medicineId.value })),
})

// Mencegah catatan yang belum disimpan hilang karena berpindah halaman.
function useUnsavedWarning(dirty) {
  const { modal } = App.useApp()
  const blocker = useBlocker(dirty)

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    const dialog = modal.confirm({
      title: 'Tinggalkan halaman?',
      content: 'Pemeriksaan yang belum disimpan akan hilang.',
      okText: 'Tinggalkan',
      cancelText: 'Tetap di sini',
      onOk: blocker.proceed,
      onCancel: blocker.reset,
    })
    return () => dialog.destroy()
  }, [blocker, modal])

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
}

// Dipakai untuk pemeriksaan baru, dan untuk koreksi jika `amending`.
export default function ExamForm({ visitId, exam, vitals, amending, onClose, unsaved = new Set(), suggested }) {
  const { message, modal } = App.useApp()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [dirty, setDirty] = useState(false)
  const saveDraft = visits.useSubmit('exam', 'put')
  const finish = visits.useSubmit('finish')
  const amend = visits.useSubmit('amend')
  useUnsavedWarning(dirty)

  const submitDraft = async () => {
    // Draf boleh belum ada diagnosis, tetapi baris obat harus lengkap.
    const values = await form.validateFields([['prescriptions']], { recursive: true }).then(() => form.getFieldsValue(), () => null)
    if (!values) return
    saveDraft.mutate({ id: visitId, ...toRequest(values) }, {
      onSuccess: () => {
        setDirty(false)
        message.success('Draf tersimpan.')
      },
    })
  }

  const confirmSubmit = ({ title, content, okText, mutation, body, success, onDone }) =>
    modal.confirm({
      title,
      content,
      okText,
      cancelText: 'Periksa lagi',
      onOk: () =>
        mutation.mutateAsync({ id: visitId, ...body }).then(
          () => {
            setDirty(false)
            message.success(success)
            onDone?.()
          },
          () => {}, // galat ditampilkan di atas tombol
        ),
    })

  const submit = ({ vitals: newVitals, reason, ...values }) => {
    if (!amending && (unsaved.size > 0 || suggested)) {
      modal.warning({
        title: 'Ada isian layanan yang belum disimpan',
        content: 'Periksa dan simpan dulu bagian berlabel oranye di kartu Isian layanan, agar ikut terkirim ke SATUSEHAT.',
      })
      return
    }
    return amending
      ? confirmSubmit({
          title: 'Simpan koreksi?',
          content: 'Isi sebelumnya tetap tersimpan sebagai riwayat, dan data di SATUSEHAT diperbarui.',
          okText: 'Simpan koreksi',
          mutation: amend,
          body: { ...toRequest(values), vitals: withoutEmpty(newVitals), reason },
          success: 'Koreksi tersimpan.',
          onDone: onClose,
        })
      : confirmSubmit({
          title: 'Selesaikan kunjungan?',
          content: 'Rekam medis akan dikunci dan dikirim ke SATUSEHAT. Resep diteruskan ke farmasi.',
          okText: 'Selesaikan',
          mutation: finish,
          body: toRequest(values),
          success: 'Kunjungan selesai.',
        })
  }

  return (
    <Form
      form={form}
      name="exam"
      layout="vertical"
      initialValues={{ ...toFormValues(exam), vitals }}
      onValuesChange={() => setDirty(true)}
      onFinish={submit}
      scrollToFirstError
    >
      {amending && (
        <Card title="Tanda vital"><VitalsFields prefix={['vitals']} /></Card>
      )}
      <Card title="Catatan pemeriksaan (SOAP)">
        <div className="two-columns">
          {NOTES.map(({ name, label, placeholder }) => (
            <Form.Item key={name} name={name} label={label}>
              <Input.TextArea autoSize={{ minRows: 2 }} maxLength={5000} placeholder={placeholder} />
            </Form.Item>
          ))}
        </div>
      </Card>
      <Card title="Diagnosis dan tindakan">
        <div className="two-columns">
          <Form.Item
            name="diagnoses"
            label="Diagnosis (ICD-10)"
            extra="Yang dipilih pertama menjadi diagnosis utama."
            rules={[{ required: true, message: 'Isi minimal satu diagnosis' }]}
          >
            <SearchSelect
              mode="multiple"
              path="terminologies"
              params={{ system: 'icd10' }}
              toOption={codeOption}
              placeholder="Cari kode atau nama penyakit"
            />
          </Form.Item>
          <Form.Item name="procedures" label="Tindakan (ICD-9-CM)">
            <SearchSelect
              mode="multiple"
              path="terminologies"
              params={{ system: 'icd9cm' }}
              toOption={codeOption}
              placeholder="Cari kode atau nama tindakan"
            />
          </Form.Item>
        </div>
      </Card>
      {!amending && <Card title="Resep"><PrescriptionFields /></Card>}
      <Card title={amending ? 'Penutup' : 'Cara pulang'}>
        <Form.Item name="discharge" label="Pasien pulang">
          <Radio.Group options={Object.entries(DISCHARGES).map(([value, label]) => ({ value, label }))} />
        </Form.Item>
        {amending && (
          <Form.Item name="reason" label="Alasan koreksi" rules={[requiredText('Isi alasan koreksi')]}>
            <Input maxLength={255} placeholder="Salah memilih kode diagnosis" />
          </Form.Item>
        )}
      </Card>
      <ErrorAlert error={finish.error ?? amend.error ?? saveDraft.error} />
      {amending ? (
        <Space wrap>
          <Button type="primary" size="large" htmlType="submit">Simpan koreksi</Button>
          <Button size="large" onClick={onClose}>Batal</Button>
        </Space>
      ) : (
        <Space wrap>
          <Button type="primary" size="large" htmlType="submit">Selesaikan kunjungan</Button>
          <Button size="large" loading={saveDraft.isPending} onClick={submitDraft}>Simpan draf</Button>
          <Button size="large" type="text" onClick={() => navigate('/kunjungan')}>Kembali ke antrean</Button>
        </Space>
      )}
    </Form>
  )
}

import { FileTextOutlined, UploadOutlined } from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, App, Button, DatePicker, Form, Input, Modal, Select, Spin, Upload } from 'antd'
import { api } from '../../api/client'
import ChoiceCards from '../../components/ChoiceCards'
import ErrorAlert from '../../components/ErrorAlert'
import { requiredText } from '../../components/formRules'
import FormSection from '../../components/FormSection'
import ModalHeading from '../../components/ModalHeading'
import SwitchField from '../../components/SwitchField'
import { formatDateTime } from '../../lib/format'

const NIK = [{ required: true, pattern: /^\d{16}$/, message: 'NIK 16 angka' }]
const GENDERS = [{ value: 'male', label: 'Laki-laki' }, { value: 'female', label: 'Perempuan' }]
const DATE_FORMAT = ['DD-MM-YYYY', 'DDMMYYYY']
const FAMILY_CARD = [{ required: true, pattern: /^\d{16}$/, message: 'Nomor KK 16 angka' }]
const ROLES = [
  { key: 'father', title: 'Ayah' },
  { key: 'reporter', title: 'Pelapor' },
  { key: 'witness', title: 'Saksi' },
]

function PersonFields({ role }) {
  const name = (field) => ['people', role, field]
  return (
    <>
      <Form.Item name={name('nik')} label="NIK" className="span-5" rules={NIK}><Input maxLength={16} inputMode="numeric" /></Form.Item>
      <Form.Item name={name('fullName')} label="Nama lengkap" className="span-7" rules={[requiredText('Isi nama lengkap')]}><Input maxLength={150} /></Form.Item>
      <Form.Item name={name('gender')} label="Jenis kelamin" className="span-5" rules={[{ required: true, message: 'Pilih jenis kelamin' }]}>
        <ChoiceCards options={GENDERS} />
      </Form.Item>
      <Form.Item name={name('birthDate')} label="Tanggal lahir" className="span-4" rules={[{ required: true, message: 'Isi tanggal lahir' }]}>
        <DatePicker format={DATE_FORMAT} style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item name={name('phone')} label="Telepon" className="span-3"><Input maxLength={20} inputMode="tel" /></Form.Item>
    </>
  )
}

const day = (value) => value?.format('YYYY-MM-DD') ?? ''
const person = (p = {}) => ({ nik: p.nik, fullName: p.fullName, gender: p.gender, birthDate: day(p.birthDate), phone: p.phone ?? '' })

// Laporan kelahiran untuk Dukcapil lewat SATUSEHAT: data keluarga, ayah, pelapor, saksi, dan dokumen pendukung.
export default function BirthReportForm({ baby, onClose }) {
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const [form] = Form.useForm()
  const path = `/patients/${baby.id}/birth-report`
  const info = useQuery({ queryKey: ['birth-report', baby.id], queryFn: () => api.get(path) })
  const save = useMutation({
    mutationFn: (values) => {
      const people = {
        father: person(values.people.father),
        witness: person(values.people.witness),
        reporter: person(values.sameAsFather ? values.people.father : values.people.reporter),
      }
      const body = new FormData()
      body.append('data', JSON.stringify({
        religion: values.religion,
        familyStatus: values.familyStatus,
        headOfFamily: values.headOfFamily,
        familyCard: values.familyCard,
        marriageDate: day(values.marriageDate),
        people,
      }))
      for (const d of info.data.documents) {
        const file = values.files?.[d.value]?.[0]?.originFileObj
        if (file) body.append(d.value, file)
      }
      return api.upload(path, body)
    },
    onSuccess: () => {
      message.success('Laporan kelahiran tersimpan dan sedang dikirim ke SATUSEHAT.')
      queryClient.invalidateQueries({ queryKey: ['birth-report', baby.id] })
      onClose()
    },
    // Pesan juga muncul di atas formulir, tetapi formulirnya panjang, jadi ditampilkan juga di sini.
    onError: (error) => message.error(error.message, 8),
  })

  const report = info.data?.report
  const sameAsFather = Form.useWatch('sameAsFather', form)

  return (
    <Modal
      open
      width={800}
      title={<ModalHeading icon={<FileTextOutlined />} title="Laporan kelahiran" description={baby.fullName} />}
      okText="Kirim laporan"
      cancelText={report ? 'Tutup' : 'Batal'}
      okButtonProps={{ hidden: !!report || !info.data }}
      confirmLoading={save.isPending}
      onOk={form.submit}
      onCancel={onClose}
    >
      <ErrorAlert error={info.error || save.error} />
      {info.isPending && <Spin style={{ display: 'block', margin: 24 }} />}
      {report && (
        <Alert
          type="success"
          showIcon
          title={`Sudah dilaporkan ${formatDateTime(report.reportedAt)}`}
          description={report.taskId ? `Diterima SATUSEHAT (Task ${report.taskId}).` : 'Masih dalam antrean pengiriman ke SATUSEHAT.'}
        />
      )}
      {info.data && !report && (
        <Form form={form} layout="vertical" requiredMark="optional" scrollToFirstError={{ block: 'center' }} onFinish={save.mutate} initialValues={{ sameAsFather: true, familyStatus: 'CHILD' }}>
          <Alert
            type="info"
            showIcon
            title="Hanya untuk bayi yang lahir di klinik ini. Kunjungan persalinan ibunya harus tercatat di tanggal lahir bayi."
          />
          <FormSection title="Keluarga">
            <Form.Item name="familyCard" label="Nomor KK" className="span-5" rules={FAMILY_CARD}><Input maxLength={16} inputMode="numeric" /></Form.Item>
            <Form.Item name="headOfFamily" label="Nama kepala keluarga" className="span-7" rules={[requiredText('Isi nama kepala keluarga')]}><Input maxLength={150} /></Form.Item>
            <Form.Item name="religion" label="Agama" className="span-4" rules={[{ required: true, message: 'Pilih agama' }]}><Select options={info.data.religions} placeholder="Pilih" /></Form.Item>
            <Form.Item name="familyStatus" label="Status dalam keluarga" className="span-4" rules={[{ required: true, message: 'Pilih status' }]}><Select options={info.data.familyStatuses} /></Form.Item>
            <Form.Item name="marriageDate" label="Orang tua menikah" className="span-4"><DatePicker format={DATE_FORMAT} style={{ width: '100%' }} /></Form.Item>
          </FormSection>
          {ROLES.map(({ key, title }) => (
            <FormSection key={key} title={title}>
              {key === 'reporter' && <SwitchField name="sameAsFather" label="Pelapor adalah ayah" />}
              {!(key === 'reporter' && sameAsFather) && <PersonFields role={key} />}
            </FormSection>
          ))}
          <FormSection title="Dokumen (PDF, JPG, atau PNG, maks. 2 MB)">
            {info.data.documents.map((d) => (
              <Form.Item
                key={d.value}
                name={['files', d.value]}
                label={d.label.replace(/ \(.*\)$/, '')}
                tooltip={d.label.match(/\((.*)\)$/)?.[1]}
                className="span-4"
                valuePropName="fileList"
                getValueFromEvent={(e) => e.fileList.slice(-1)}
                rules={d.value === 'surat-kuasa' ? [] : [{ required: true, message: 'Wajib diunggah' }]}
              >
                <Upload beforeUpload={() => false} maxCount={1} accept=".pdf,.jpg,.jpeg,.png">
                  <Button icon={<UploadOutlined />}>Pilih berkas</Button>
                </Upload>
              </Form.Item>
            ))}
          </FormSection>
        </Form>
      )}
    </Modal>
  )
}

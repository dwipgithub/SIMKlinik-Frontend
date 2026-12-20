import { CameraOutlined, DeleteOutlined, EnvironmentOutlined, MailOutlined, PhoneOutlined, SafetyCertificateOutlined, SaveOutlined } from '@ant-design/icons'
import { App, Button, Card, Form, Input, Skeleton, Upload } from 'antd'
import { useState } from 'react'
import ErrorAlert from '../../components/ErrorAlert'
import { requiredText } from '../../components/formRules'
import PageHeader from '../../components/PageHeader'
import { useClinic, useSaveClinic } from './api'
import { LetterheadView } from './Letterhead'
import { resizeLogo } from './resizeLogo'

// Kotak logo: klik atau seret gambar ke sini.
function LogoInput({ value, onChange }) {
  const { message } = App.useApp()
  const pick = (file) => {
    resizeLogo(file).then(onChange, (error) => message.error(error.message))
    return false // tidak langsung dikirim, disimpan bersama isian lain
  }
  return (
    <div className="logo-input">
      <Upload.Dragger accept=".png,.jpg,.jpeg" showUploadList={false} beforeUpload={pick}>
        {value ? <img src={value} alt="Logo klinik" /> : <span className="logo-empty"><CameraOutlined />Pilih logo</span>}
      </Upload.Dragger>
      {value
        ? <Button type="text" size="small" danger icon={<DeleteOutlined />} onClick={() => onChange('')}>Hapus logo</Button>
        : <small>PNG atau JPG</small>}
    </div>
  )
}

// Contoh lembar agar kopnya terlihat seperti saat dicetak. Isinya hanya garis pengganti teks.
function PaperPreview({ values }) {
  return (
    <div className="paper-preview">
      <LetterheadView {...values} name={values.name || 'Nama klinik'} />
      <div className="paper-lines" aria-hidden>
        {[38, 100, 92, 100, 64].map((width, index) => <span key={index} style={{ width: `${width}%` }} />)}
      </div>
    </div>
  )
}

function ProfileForm({ profile }) {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [dirty, setDirty] = useState(false)
  const values = Form.useWatch([], form) ?? profile
  const save = useSaveClinic()
  const submit = (body) =>
    save.mutate(body, {
      onSuccess: () => {
        setDirty(false)
        message.success('Profil klinik tersimpan.')
      },
    })

  return (
    <div className="clinic-profile">
      <Card title="Identitas klinik">
        <ErrorAlert error={save.error} />
        <Form form={form} layout="vertical" requiredMark={false} initialValues={profile} onFinish={submit} onValuesChange={() => setDirty(true)}>
          <div className="clinic-fields">
            <Form.Item name="logo" className="clinic-logo"><LogoInput /></Form.Item>
            <Form.Item name="name" label="Nama klinik" className="clinic-wide" rules={[requiredText('Isi nama klinik')]}>
              <Input maxLength={150} placeholder="Klinik Pratama Sehat" />
            </Form.Item>
            <Form.Item name="address" label="Alamat" className="clinic-wide">
              <Input prefix={<EnvironmentOutlined />} maxLength={255} placeholder="Jl. Melati No. 1, Jakarta Selatan 12345" />
            </Form.Item>
            <Form.Item name="phone" label="Telepon" className="clinic-half">
              <Input prefix={<PhoneOutlined />} maxLength={50} inputMode="tel" placeholder="(021) 1234567" />
            </Form.Item>
            <Form.Item name="email" label="Email" rules={[{ type: 'email', message: 'Email tidak valid' }]}>
              <Input prefix={<MailOutlined />} maxLength={100} inputMode="email" placeholder="info@klinik.id" />
            </Form.Item>
            <Form.Item name="licenseNumber" label="Nomor izin operasional" className="clinic-half">
              <Input prefix={<SafetyCertificateOutlined />} maxLength={100} placeholder="503/001/2026" />
            </Form.Item>
            <div className="clinic-save">
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} disabled={!dirty} loading={save.isPending}>Simpan</Button>
            </div>
          </div>
        </Form>
      </Card>
      <Card title="Pratinjau kop"><PaperPreview values={values} /></Card>
    </div>
  )
}

// Identitas klinik yang tampil di kop kuitansi, hasil lab, dan resume MCU.
export default function ClinicPage() {
  const { data, error, refetch } = useClinic()
  return (
    <>
      <PageHeader title="Profil Klinik" description="Tampil sebagai kop di kuitansi, resep, hasil lab, resume MCU, dan laporan." />
      <ErrorAlert error={error} onRetry={refetch} />
      {data ? <ProfileForm profile={data} /> : !error && <Card><Skeleton active /></Card>}
    </>
  )
}

import { ExperimentOutlined } from '@ant-design/icons'
import { App, Form } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import RupiahInput from '../../components/RupiahInput'
import SwitchField from '../../components/SwitchField'
import { tests } from './api'
import { kptlValue } from './kptl'
import KptlField from './KptlField'

// Nama dan kode pemeriksaan mengikuti katalog resmi, jadi hanya tarif dan ketersediaannya yang diatur.
export default function TestForm({ test, onClose }) {
  const { message } = App.useApp()
  const save = tests.useSave()
  const submit = ({ kptl, price, isActive }) =>
    save.mutate({ id: test.id, price: price ?? null, isActive, kptlCode: kptl?.value ?? '' }, {
      onSuccess: () => {
        message.success('Pemeriksaan tersimpan.')
        onClose()
      },
    })

  return (
    <FormModal
      width={640}
      icon={<ExperimentOutlined />}
      title={test.label}
      description={`${test.group} · kode ${test.code}`}
      initialValues={{ ...test, kptl: kptlValue(test) }}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection>
        <Form.Item
          name="price"
          label="Harga"
          className="span-5"
          tooltip="Jika dikosongkan, biayanya tidak masuk otomatis ke tagihan. Isi 0 jika gratis."
        >
          <RupiahInput autoFocus placeholder="Belum diisi" />
        </Form.Item>
        <KptlField placeholder="Cari nama pemeriksaan" note={test.kptlNote || (test.suggestedKptl && `Saran: ${test.suggestedKptl.display} (${test.suggestedKptl.code}).`)} />
        <SwitchField name="isActive" label="Tersedia di klinik" hint="Jika dimatikan, dokter tidak bisa memintanya." />
      </FormSection>
    </FormModal>
  )
}

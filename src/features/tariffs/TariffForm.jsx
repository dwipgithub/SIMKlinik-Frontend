import { TagsOutlined } from '@ant-design/icons'
import { App, Form, Input } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import RupiahInput from '../../components/RupiahInput'
import SwitchField from '../../components/SwitchField'
import { tariffs } from './api'
import { kptlValue } from './kptl'
import KptlField from './KptlField'

export default function TariffForm({ tariff, onClose }) {
  const { message } = App.useApp()
  const save = tariffs.useSave()
  const submit = ({ kptl, ...values }) =>
    save.mutate({ id: tariff.id, ...values, kptlCode: kptl?.value ?? '' }, {
      onSuccess: () => {
        message.success('Layanan tersimpan.')
        onClose()
      },
    })

  return (
    <FormModal
      width={640}
      icon={<TagsOutlined />}
      title={tariff.id ? 'Ubah layanan' : 'Tambah layanan'}
      description="Kuitansi yang sudah dibuat tidak ikut berubah."
      initialValues={{ ...tariff, kptl: kptlValue(tariff) }}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection>
        <Form.Item name="name" className="span-8" label="Nama layanan" rules={[requiredText('Isi nama layanan')]}>
          <Input maxLength={150} placeholder="Konsultasi dokter umum" autoFocus />
        </Form.Item>
        <Form.Item name="price" label="Harga" className="span-4" rules={[{ required: true, message: 'Isi harga' }]}>
          <RupiahInput />
        </Form.Item>
        <KptlField placeholder="Cari, misalnya konsultasi atau injeksi" />
        {tariff.id && <SwitchField name="isActive" label="Masih dipakai" />}
      </FormSection>
    </FormModal>
  )
}

import { ExperimentOutlined } from '@ant-design/icons'
import { PillIcon } from '../../components/icons'
import { App, Form, Input, InputNumber, Select } from 'antd'
import ChoiceCards from '../../components/ChoiceCards'
import { requiredText } from '../../components/formRules'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import SwitchField from '../../components/SwitchField'
import RupiahInput from '../../components/RupiahInput'
import { useCatalog } from '../catalog/api'
import { useOptions } from '../visits/api'
import { medicines } from './api'
import KfaPicker from './KfaPicker'

const KINDS = [
  { value: 'medicine', label: 'Obat', icon: <PillIcon /> },
  { value: 'vaccine', label: 'Vaksin', icon: <ExperimentOutlined /> },
]

function KfaField({ units }) {
  const form = Form.useFormInstance()
  // Satuan hanya diisi otomatis jika satuan dari KFA dikenal aplikasi.
  const fill = (product) => {
    const unit = units.find((u) => u.toLowerCase() === product.unit?.toLowerCase())
    form.setFieldsValue({
      name: product.name.slice(0, 255),
      kind: product.isVaccine ? 'vaccine' : 'medicine',
      unit,
      // Isi botol, vial, dan sejenisnya diukur dengan satuan lain, jadi dosisnya dipilih petugas.
      doseUnit: ['tablet', 'kapsul', 'suppositoria'].includes(unit) ? unit : undefined,
    })
  }
  return (
    <Form.Item
      name="kfaCode"
      label="Produk KFA"
      tooltip="Kode KFA tidak bisa diubah setelah disimpan."
      rules={[{ required: true, message: 'Pilih produk atau isi kode KFA' }, { pattern: /^93\d{6}$/, message: 'Gunakan kode produk aktual: 8 angka berawalan 93' }]}
    >
      <KfaPicker onPick={fill} onClear={() => form.setFieldValue('kfaCode', undefined)} />
    </Form.Item>
  )
}

export default function MedicineForm({ medicine, onClose }) {
  const { message } = App.useApp()
  const save = medicines.useSave()
  const options = useOptions()
  const { data: catalog } = useCatalog()
  const units = options.data?.medicineUnits ?? []
  const unitOptions = units.map((unit) => ({ value: unit, label: unit }))
  const isNew = !medicine.id
  const submit = (values) =>
    save.mutate({ id: medicine.id, ...values, minStock: values.minStock ?? 0 }, {
      onSuccess: () => {
        message.success('Obat tersimpan.')
        onClose()
      },
    })

  return (
    <FormModal
      width={800}
      icon={<PillIcon />}
      title={isNew ? 'Tambah obat' : 'Ubah obat'}
      description={isNew ? 'Pilih dari daftar KFA, lalu lengkapi satuan dan harganya.' : `Kode KFA ${medicine.kfaCode}`}
      okText={isNew ? 'Simpan obat' : 'Simpan'}
      initialValues={{ route: 'O', kind: 'medicine', minStock: 0, ...medicine, vaccineGroup: medicine.vaccineGroup || undefined }}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection title="Identitas">
        {isNew && <KfaField units={units} />}
        <Form.Item name="name" label="Nama" className={isNew ? 'span-7' : undefined} rules={[requiredText('Isi nama')]}>
          <Input maxLength={255} placeholder="Parasetamol 500 mg" />
        </Form.Item>
        {isNew && (
          <Form.Item name="kind" label="Jenis" className="span-5" rules={[{ required: true }]}>
            <ChoiceCards options={KINDS} />
          </Form.Item>
        )}
        <Form.Item noStyle dependencies={['kind']}>
          {({ getFieldValue }) => (medicine.kind ?? getFieldValue('kind')) === 'vaccine' && (
            <Form.Item name="vaccineGroup" label="Kelompok vaksin" rules={[{ required: true, message: 'Pilih kelompok vaksin' }]}>
              <Select
                showSearch={{ optionFilterProp: 'label' }}
                options={catalog?.vaccineGroups.map(({ code, label }) => ({ value: code, label }))}
                placeholder="Hepatitis B"
              />
            </Form.Item>
          )}
        </Form.Item>
      </FormSection>

      <FormSection title="Pemakaian dan harga">
        <Form.Item name="unit" className="span-3" label="Satuan stok" rules={[{ required: true, message: 'Pilih satuan stok' }]}>
          <Select options={unitOptions} placeholder="Pilih" />
        </Form.Item>
        <Form.Item name="doseUnit" className="span-3" label="Satuan dosis" tooltip="Contoh sirup: stok dihitung per botol, dosis per mL." rules={[{ required: true, message: 'Pilih satuan dosis' }]}>
          <Select options={unitOptions} placeholder="Pilih" />
        </Form.Item>
        <Form.Item name="route" className="span-3" label="Rute pemberian" rules={[{ required: true, message: 'Pilih rute' }]}>
          <Select options={options.data?.medicineRoutes.map(({ id, name }) => ({ value: id, label: name }))} />
        </Form.Item>
        <Form.Item noStyle dependencies={['unit']}>
          {({ getFieldValue }) => (
            <Form.Item name="price" className="span-3" label={`Harga per ${getFieldValue('unit') ?? 'satuan'}`} rules={[{ required: true, message: 'Isi harga' }]}>
              <RupiahInput placeholder="0" />
            </Form.Item>
          )}
        </Form.Item>
        <Form.Item name="minStock" className="span-4" label="Stok minimal" tooltip="Peringatan muncul jika stoknya mencapai angka ini. Isi 0 jika tidak perlu.">
          <InputNumber precision={0} min={0} max={1_000_000} controls={false} style={{ width: '100%' }} />
        </Form.Item>
        {!isNew && <SwitchField name="isActive" label="Bisa diresepkan" />}
      </FormSection>
    </FormModal>
  )
}

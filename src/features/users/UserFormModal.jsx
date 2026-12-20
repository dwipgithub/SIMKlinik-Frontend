import { UserOutlined } from '@ant-design/icons'
import { Form, Input, Select } from 'antd'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { requiredText } from '../../components/formRules'
import SwitchField from '../../components/SwitchField'
import { ROLE_OPTIONS, ROLES } from '../../lib/roles'
import { useAccess } from '../access/api'
import { useOptions } from '../visits/api'
import { users } from './api'

// Menu yang didapat dari peran yang dipilih, agar admin tahu sebelum menyimpan.
function RoleAccess() {
  const role = Form.useWatch('role')
  const { data } = useAccess()
  if (!role || !data) return null
  const labels = data.permissions.filter(({ key }) => data.access[role].includes(key)).map(({ label }) => label)
  return <p className="role-access"><strong>Akses {ROLES[role].label}:</strong> {labels.join(', ') || 'hanya Beranda'}. Diatur di menu Hak Akses.</p>
}

export default function UserFormModal({ user, isSelf, onClose, onSaved }) {
  const save = users.useSave()
  const options = useOptions()
  const submit = (values) => save.mutate({ id: user.id, ...values, practitionerId: values.practitionerId ?? null }, { onSuccess: onSaved })

  return (
    <FormModal
      width={680}
      icon={<UserOutlined />}
      description={user.id ? `Username ${user.username}` : 'Password sementara ditampilkan setelah disimpan.'}
      title={user.id ? 'Ubah pengguna' : 'Tambah pengguna'}
      initialValues={user}
      save={save}
      onSubmit={submit}
      onClose={onClose}
    >
      <FormSection>
        <Form.Item name="fullName" className="span-7" label="Nama lengkap" rules={[requiredText('Isi nama lengkap')]}>
          <Input maxLength={150} autoFocus />
        </Form.Item>
        {!user.id && (
          <Form.Item
            name="username"
            className="span-5"
            label="Username"
            rules={[
              { required: true, message: 'Isi username' },
              { pattern: /^[a-zA-Z0-9]{3,50}$/, message: 'Minimal 3 karakter, hanya huruf dan angka' },
            ]}
          >
            <Input maxLength={50} autoComplete="off" />
          </Form.Item>
        )}
        <Form.Item name="role" className="span-5" label="Peran" rules={[{ required: true, message: 'Pilih peran' }]}>
          <Select options={ROLE_OPTIONS} placeholder="Pilih peran" disabled={isSelf} />
        </Form.Item>
        <Form.Item
          name="practitionerId"
          label="Data tenaga kesehatan"
          className={user.id ? undefined : 'span-7'}
          tooltip="Tautkan akun dokter, perawat, dan farmasi agar tercatat sebagai pelaksana di SATUSEHAT."
        >
          <Select
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            options={options.data?.practitioners.map(({ id, name }) => ({ value: id, label: name }))}
            placeholder="Tidak ditautkan"
          />
        </Form.Item>
        <RoleAccess />
        {user.id && (
          <SwitchField name="isActive" label="Akun aktif" hint="Akun nonaktif langsung keluar dan tidak bisa masuk." disabled={isSelf} />
        )}
      </FormSection>
    </FormModal>
  )
}

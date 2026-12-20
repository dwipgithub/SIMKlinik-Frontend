import { KeyOutlined, LockOutlined } from '@ant-design/icons'
import { App, Button, Form, Input } from 'antd'
import ErrorAlert from '../../components/ErrorAlert'
import { useChangePassword, useLogout } from './api'
import AuthLayout from './AuthLayout'

export default function ChangePasswordPage() {
  const { message } = App.useApp()
  const changePassword = useChangePassword()
  const logout = useLogout()

  const submit = (values) =>
    changePassword.mutate(values, {
      onSuccess: () => message.success('Password tersimpan. Silakan masuk dengan password baru.'),
    })

  return (
    <AuthLayout icon={<KeyOutlined />} title="Buat password baru" description="Ganti password sementara sebelum melanjutkan.">
      <ErrorAlert error={changePassword.error} />
      <Form layout="vertical" size="large" requiredMark={false} onFinish={submit}>
        <Form.Item name="oldPassword" label="Password sementara" rules={[{ required: true, message: 'Isi password sementara' }]}>
          <Input.Password prefix={<LockOutlined />} autoComplete="current-password" maxLength={72} />
        </Form.Item>
        <Form.Item
          name="newPassword"
          label="Password baru"
          extra="Minimal 10 karakter."
          rules={[
            { required: true, message: 'Isi password baru' },
            { min: 10, message: 'Password minimal 10 karakter' },
            { pattern: /^[ -~]*$/, message: 'Gunakan huruf, angka, atau simbol pada keyboard standar' },
          ]}
        >
          <Input.Password prefix={<LockOutlined />} autoComplete="new-password" maxLength={72} />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="Ulangi password baru"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: 'Ulangi password baru' },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                !value || value === getFieldValue('newPassword')
                  ? Promise.resolve()
                  : Promise.reject(new Error('Password tidak sama')),
            }),
          ]}
        >
          <Input.Password prefix={<LockOutlined />} autoComplete="new-password" maxLength={72} />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={changePassword.isPending}>Simpan password</Button>
        <Button type="text" block style={{ marginTop: 8 }} onClick={() => logout.mutate()}>Keluar</Button>
      </Form>
    </AuthLayout>
  )
}

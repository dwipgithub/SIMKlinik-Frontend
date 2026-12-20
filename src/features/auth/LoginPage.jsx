import { ArrowRightOutlined, LockOutlined, UserOutlined } from '@ant-design/icons'
import { Button, Form, Input } from 'antd'
import ErrorAlert from '../../components/ErrorAlert'
import { greeting } from '../../lib/format'
import { useLogin } from './api'
import AuthLayout from './AuthLayout'

export default function LoginPage() {
  const login = useLogin()

  return (
    <AuthLayout
      icon={<UserOutlined />}
      title={greeting()}
      description="Silakan masuk untuk mulai bekerja."
      note="Lupa password? Hubungi admin klinik."
    >
      {/* key membuat getaran diputar ulang pada setiap percobaan yang gagal. */}
      {login.error && <div key={login.submittedAt} className="auth-shake"><ErrorAlert error={login.error} /></div>}
      <Form layout="vertical" size="large" requiredMark={false} onFinish={login.mutate}>
        <Form.Item name="username" label="Username" rules={[{ required: true, message: 'Isi username Anda' }]}>
          <Input prefix={<UserOutlined />} autoComplete="username" autoFocus maxLength={50} placeholder="Username Anda" />
        </Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Isi password Anda' }]}>
          <Input.Password prefix={<LockOutlined />} autoComplete="current-password" maxLength={72} placeholder="Password Anda" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block icon={<ArrowRightOutlined aria-hidden aria-label={undefined} />} iconPlacement="end" loading={login.isPending}>Masuk</Button>
      </Form>
    </AuthLayout>
  )
}

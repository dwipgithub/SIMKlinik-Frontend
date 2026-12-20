import { Button, Result, Spin } from 'antd'
import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import AppLayout from './components/AppLayout'
import { useMe } from './features/auth/api'
import ChangePasswordPage from './features/auth/ChangePasswordPage'
import LoginPage from './features/auth/LoginPage'
import { routesFor } from './routes'

const loading = <Spin size="large" style={{ display: 'block', margin: '30vh auto' }} />

export default function App() {
  const { data: user, isPending, error, refetch } = useMe()

  if (isPending) return loading
  if (error) {
    return (
      <Result
        status="warning"
        title="Aplikasi belum dapat dibuka"
        subTitle={error.message}
        extra={<Button type="primary" onClick={() => refetch()}>Coba lagi</Button>}
      />
    )
  }
  if (!user) return <LoginPage />
  if (user.mustChangePassword) return <ChangePasswordPage />

  return (
    <AppLayout user={user}>
      <Suspense fallback={loading}>
        <Routes>
          {routesFor(user).map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page user={user} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppLayout>
  )
}

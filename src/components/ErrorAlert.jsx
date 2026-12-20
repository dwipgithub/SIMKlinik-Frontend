import { Alert, Button } from 'antd'

export default function ErrorAlert({ error, onRetry }) {
  if (!error) return null
  return (
    <Alert
      type="error"
      showIcon
      title={error.message}
      action={onRetry && <Button size="small" onClick={() => onRetry()}>Coba lagi</Button>}
      style={{ marginBottom: 16 }}
    />
  )
}

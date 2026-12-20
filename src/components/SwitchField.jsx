import { Form, Switch } from 'antd'

// Pilihan ya atau tidak dalam satu baris.
export default function SwitchField({ name, label, hint, disabled }) {
  return (
    <label className="switch-field">
      <Form.Item name={name} valuePropName="checked" noStyle>
        <Switch disabled={disabled} />
      </Form.Item>
      <span>{label}{hint && <small>{hint}</small>}</span>
    </label>
  )
}

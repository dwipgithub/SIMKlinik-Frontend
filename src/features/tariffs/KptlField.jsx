import { Form } from 'antd'
import SearchSelect from '../../components/SearchSelect'
import { kptlOption } from './kptl'

export default function KptlField({ placeholder, note }) {
  return (
    <Form.Item name="kptl" label="Kode KPTL" extra={note || 'Tanpa kode ini, biayanya tidak ikut dikirim ke SATUSEHAT.'}>
      <SearchSelect allowClear path="terminologies" params={{ system: 'kptl' }} toOption={kptlOption} placeholder={placeholder} />
    </Form.Item>
  )
}

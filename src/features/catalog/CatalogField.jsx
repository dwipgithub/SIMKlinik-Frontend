import { DatePicker, Form, Input, InputNumber, Radio, Select, TimePicker } from 'antd'
import dayjs from 'dayjs'
import SearchSelect from '../../components/SearchSelect'
import { unitOf } from './api'

const YES_NO = [{ value: 'true', label: 'Ya' }, { value: 'false', label: 'Tidak' }]
const DATE_FORMAT = ['DD-MM-YYYY', 'DDMMYYYY']
const toOptions = (options) => options.map(({ code, label }) => ({ value: code, label }))
const isShort = (options) => options.length <= 2 || (options.length <= 3 && options.every(({ label }) => label.length <= 8))

// "Tidak ada" tidak boleh dipilih bersama pilihan lain.
const exclusive = (none) => (next, previous = []) => {
  if (!none || next.length < 2) return next
  return next.includes(none) && !previous.includes(none) ? [none] : next.filter((code) => code !== none)
}

function Control({ def, question, ...props }) {
  const { type, options, placeholder } = def
  switch (type) {
    case 'quantity':
    case 'integer':
    case 'perDay':
      return (
        <InputNumber
          {...props}
          suffix={type === 'perDay' ? 'batang' : unitOf(def)}
          controls={false}
          decimalSeparator=","
          precision={type === 'quantity' ? undefined : 0}
          style={{ width: '100%' }}
        />
      )
    case 'boolean':
      return question
        ? <Radio.Group {...props} optionType="button" options={YES_NO} />
        : <Select {...props} allowClear options={YES_NO} placeholder="Pilih" />
    case 'choice':
    case 'finding':
      return isShort(options)
        ? <Radio.Group {...props} optionType="button" options={toOptions(options)} />
        : <Select {...props} allowClear showSearch={{ optionFilterProp: 'label' }} options={toOptions(options)} placeholder="Pilih" />
    case 'multi':
      return <Select {...props} mode="multiple" allowClear options={toOptions(options)} placeholder="Pilih satu atau lebih" />
    case 'date':
      return <DatePicker {...props} format={DATE_FORMAT} style={{ width: '100%' }} />
    case 'datetime':
      return <DatePicker {...props} showTime={{ format: 'HH:mm' }} format="DD-MM-YYYY HH:mm" maxDate={dayjs()} style={{ width: '100%' }} />
    case 'time':
      return <TimePicker {...props} format="HH:mm" style={{ width: '100%' }} />
    case 'ratio':
      return <Input {...props} placeholder={placeholder} inputMode="decimal" suffix={def.unit === 'm' ? undefined : unitOf(def)} />
    case 'medicine':
      return (
        <SearchSelect
          {...props}
          mode="multiple"
          path="kfa"
          toOption={(p) => ({ value: `${p.kfaCode}|${p.name}`, label: p.name })}
          placeholder="Ketik minimal 3 huruf nama obat"
        />
      )
  }
  return <Input.TextArea {...props} autoSize={{ minRows: 1 }} maxLength={5000} />
}

// Satu isian yang bentuknya ditentukan oleh katalog. `name` adalah nama simpannya.
export default function CatalogField({ def, name = def.key, required, question, extra }) {
  const rules = []
  if (required) rules.push({ required: true, message: `Isi ${def.label}` })
  if (def.min != null && def.type !== 'perDay') {
    rules.push({ type: 'number', min: def.min, max: def.max, message: `Antara ${def.min} dan ${def.max}` })
  }
  if (def.type === 'ratio') rules.push({ pattern: /^\d+([.,]\d+)?\/\d+([.,]\d+)?$/, message: `Tulis seperti ${def.placeholder}` })
  return (
    <Form.Item
      name={name}
      label={def.label}
      rules={rules}
      extra={extra}
      className={question ? 'question-item' : undefined}
      normalize={def.type === 'multi' ? exclusive(def.none) : def.type === 'ratio' ? (v) => v?.replace(',', '.') : undefined}
    >
      <Control def={def} question={question} aria-label={def.label} />
    </Form.Item>
  )
}

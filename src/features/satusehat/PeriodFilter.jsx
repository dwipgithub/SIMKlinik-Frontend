import { DatePicker } from 'antd'
import dayjs from 'dayjs'

const START = dayjs('00:00', 'HH:mm')
const END = dayjs('23:59', 'HH:mm')

// Dihitung saat kalender dibuka, supaya "1 jam terakhir" selalu menurut waktu sekarang.
const PRESETS = [
  { label: '1 jam terakhir', value: () => [dayjs().subtract(1, 'hour'), dayjs()] },
  { label: 'Hari ini', value: () => [dayjs().startOf('day'), dayjs().endOf('day')] },
  { label: 'Kemarin', value: () => [dayjs().subtract(1, 'day').startOf('day'), dayjs().subtract(1, 'day').endOf('day')] },
  { label: '7 hari terakhir', value: () => [dayjs().subtract(6, 'day').startOf('day'), dayjs().endOf('day')] },
  { label: 'Bulan ini', value: () => [dayjs().startOf('month'), dayjs().endOf('day')] },
]

const DATE_PRESETS = PRESETS.filter(({ label }) => !label.includes('jam'))

// Periode tanggal dan jam, atau tanggal saja jika `dateOnly`. Salah satu ujungnya boleh dikosongkan.
export default function PeriodFilter({ value, onChange, dateOnly }) {
  const change = (range) => {
    const [from, to] = range ?? []
    onChange(dateOnly ? [from?.startOf('day'), to?.endOf('day')] : [from, to])
  }
  const format = dateOnly
    ? { format: 'DD-MM-YYYY', placeholder: ['Dari tanggal', 'Sampai tanggal'], presets: DATE_PRESETS }
    : {
        format: 'DD-MM-YYYY HH:mm',
        showTime: { format: 'HH:mm', defaultOpenValue: [START, END] },
        placeholder: ['Dari tanggal dan jam', 'Sampai tanggal dan jam'],
        presets: PRESETS,
      }
  return (
    <DatePicker.RangePicker
      className={`period-filter${dateOnly ? ' period-dates' : ''}`}
      classNames={{ popup: { root: 'period-popup' } }}
      allowEmpty={[true, true]}
      {...format}
      value={value}
      onChange={change}
    />
  )
}

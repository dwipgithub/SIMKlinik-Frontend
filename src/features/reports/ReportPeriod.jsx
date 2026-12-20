import { DatePicker } from 'antd'
import dayjs from 'dayjs'

const lastMonth = () => dayjs().subtract(1, 'month')

const PRESETS = [
  { label: 'Hari ini', value: () => [dayjs(), dayjs()] },
  { label: 'Kemarin', value: () => [dayjs().subtract(1, 'day'), dayjs().subtract(1, 'day')] },
  { label: '7 hari terakhir', value: () => [dayjs().subtract(6, 'day'), dayjs()] },
  { label: 'Bulan ini', value: () => [dayjs().startOf('month'), dayjs()] },
  { label: 'Bulan lalu', value: () => [lastMonth().startOf('month'), lastMonth().endOf('month')] },
  { label: 'Tahun ini', value: () => [dayjs().startOf('year'), dayjs()] },
]

// Periode laporan, maksimal satu tahun (dibatasi server).
export default function ReportPeriod({ value, onChange }) {
  return (
    <DatePicker.RangePicker
      classNames={{ popup: { root: 'period-popup' } }}
      aria-label="Periode laporan"
      allowClear={false}
      format="DD-MM-YYYY"
      value={value}
      onChange={onChange}
      presets={PRESETS}
      style={{ width: 270, maxWidth: '100%' }}
    />
  )
}

import { InputNumber } from 'antd'

// Menampilkan pemisah ribuan, tetapi nilainya tetap angka bulat.
export default function RupiahInput(props) {
  return (
    <InputNumber
      prefix="Rp"
      min={0}
      max={1_000_000_000}
      precision={0}
      controls={false}
      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
      parser={(text) => text.replace(/\D/g, '')}
      style={{ width: '100%' }}
      {...props}
    />
  )
}

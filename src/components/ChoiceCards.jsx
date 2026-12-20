import { Radio } from 'antd'

// Pilihan tunggal berbentuk kartu sejajar. Opsi: { value, label, icon }.
export default function ChoiceCards({ options, ...props }) {
  return (
    <Radio.Group className="choice-cards" {...props}>
      {options.map(({ value, label, icon }) => <Radio key={value} value={value}>{icon} {label}</Radio>)}
    </Radio.Group>
  )
}

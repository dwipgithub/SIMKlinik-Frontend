import { Tag } from 'antd'

export default function ActiveTag({ active }) {
  return <Tag color={active ? 'green' : 'default'}>{active ? 'Aktif' : 'Nonaktif'}</Tag>
}

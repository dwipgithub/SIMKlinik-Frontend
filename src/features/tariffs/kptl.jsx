import { Tag, Typography } from 'antd'

export const kptlOption = ({ code, display, localName }) => ({ value: code, label: `${localName || display} (${code})` })

// Nilai awal untuk KptlField dari data tarif.
export const kptlValue = ({ kptlCode, kptlDisplay }) =>
  kptlCode ? { value: kptlCode, label: `${kptlDisplay} (${kptlCode})` } : undefined

export const kptlColumn = {
  title: 'Kode KPTL',
  render: (_, { kptlCode, kptlDisplay }) => kptlCode
    ? (
      <>
        {kptlCode}
        <br />
        <Typography.Text type="secondary" ellipsis={{ tooltip: true }} style={{ maxWidth: 320 }}>{kptlDisplay}</Typography.Text>
      </>
    )
    : <Tag color="orange">Belum ada kode</Tag>,
}

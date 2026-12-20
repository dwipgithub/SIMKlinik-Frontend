import { CheckOutlined, LockOutlined, SaveOutlined, UndoOutlined } from '@ant-design/icons'
import { App, Button, Card, Checkbox, Skeleton, Space, Table, Tooltip } from 'antd'
import { useState } from 'react'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { ROLES } from '../../lib/roles'
import { useAccess, useSaveAccess } from './api'

const sameSet = (a, b) => a.length === b.length && a.every((key) => b.includes(key))

function LockedCell({ owned, label }) {
  return (
    <Tooltip title="Tetap, tidak bisa diubah">
      <span className="access-locked" role="img" aria-label={`${label}: ${owned ? 'punya akses' : 'tanpa akses'}, tidak bisa diubah`}>
        {owned ? <CheckOutlined /> : '–'}
      </span>
    </Tooltip>
  )
}

function Matrix({ permissions, roles, access }) {
  const { message, modal } = App.useApp()
  const save = useSaveAccess()
  const [draft, setDraft] = useState(access)
  const labelOf = (key) => permissions.find((p) => p.key === key).label

  const toggle = (role, key) => {
    const owned = draft[role]
    setDraft({ ...draft, [role]: owned.includes(key) ? owned.filter((k) => k !== key) : [...owned, key] })
  }
  const defaults = Object.fromEntries(roles.map((role) => [role, permissions.filter((p) => p.defaults.includes(role)).map((p) => p.key)]))
  const changed = roles.filter((role) => !sameSet(draft[role], access[role]))
  const isDefault = roles.every((role) => sameSet(draft[role], defaults[role]))

  // Perubahan ditampilkan dulu dengan kata-kata, karena satu centang bisa membuka data pasien.
  const confirm = () =>
    modal.confirm({
      title: 'Simpan hak akses?',
      width: 520,
      content: (
        <>
          <ul className="access-changes">
            {changed.map((role) => {
              const added = draft[role].filter((key) => !access[role].includes(key)).map(labelOf)
              const removed = access[role].filter((key) => !draft[role].includes(key)).map(labelOf)
              return (
                <li key={role}>
                  <strong>{ROLES[role].label}</strong>
                  {added.length > 0 && <div>Ditambah: {added.join(', ')}</div>}
                  {removed.length > 0 && <div>Dicabut: {removed.join(', ')}</div>}
                </li>
              )
            })}
          </ul>
          Langsung berlaku untuk semua pengguna dengan peran itu.
        </>
      ),
      okText: 'Simpan',
      cancelText: 'Periksa lagi',
      onOk: () =>
        save.mutateAsync(Object.fromEntries(changed.map((role) => [role, draft[role]]))).then(
          () => message.success('Hak akses tersimpan.'),
          () => {}, // galat ditampilkan di atas tabel
        ),
    })

  const columns = [
    {
      title: 'Menu dan tindakan',
      fixed: 'left',
      className: 'access-name',
      render: (_, p) => (
        <>
          <strong>{p.label}</strong> {p.locked && <LockOutlined />}
          {p.description && <small>{p.description}</small>}
        </>
      ),
      onCell: (p) => (p.isGroup ? { colSpan: roles.length + 1, className: 'access-group' } : {}),
    },
    ...roles.map((role) => ({
      title: ROLES[role].label,
      key: role,
      align: 'center',
      onCell: (p) => (p.isGroup ? { colSpan: 0 } : {}),
      render: (_, p) => {
        if (p.isGroup) return null
        const label = `${p.label} untuk ${ROLES[role].label}`
        const owned = draft[role].includes(p.key)
        return p.locked ? <LockedCell owned={owned} label={label} /> : (
          <Checkbox
            aria-label={label}
            className={owned === access[role].includes(p.key) ? undefined : 'access-changed'}
            checked={owned}
            onChange={() => toggle(role, p.key)}
          />
        )
      },
    })),
  ]
  const groups = [...new Set(permissions.map(({ group }) => group))]
  const rows = groups.flatMap((group) => [
    { key: `group-${group}`, label: group, isGroup: true }, ...permissions.filter((p) => p.group === group),
  ])

  return (
    <>
      <ErrorAlert error={save.error} />
      <div className="filter-bar">
        <span className="tab-note">Centang menu yang boleh dibuka tiap peran. Beranda selalu tampil untuk semua.</span>
        <Space wrap>
          <Button icon={<UndoOutlined />} disabled={isDefault} onClick={() => setDraft(defaults)}>Kembalikan ke bawaan</Button>
          {changed.length > 0 && <Button onClick={() => setDraft(access)}>Batalkan perubahan</Button>}
          <Button type="primary" icon={<SaveOutlined />} disabled={changed.length === 0} loading={save.isPending} onClick={confirm}>Simpan</Button>
        </Space>
      </div>
      <Table className="access-table" rowKey="key" columns={columns} dataSource={rows} pagination={false} scroll={{ x: 'max-content' }} />
    </>
  )
}

// Menu dan tindakan yang boleh dipakai tiap peran.
export default function AccessPage() {
  const { data, error, refetch } = useAccess()
  return (
    <>
      <PageHeader title="Hak Akses" description="Atur menu yang tampil dan bisa dibuka oleh setiap peran." />
      <ErrorAlert error={error} onRetry={refetch} />
      {!error && <Card>{data ? <Matrix key={JSON.stringify(data.access)} {...data} /> : <Skeleton active />}</Card>}
    </>
  )
}

import { BulbOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Checkbox, Select, Space, Switch, Tabs, Tag, Typography } from 'antd'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import ActiveTag from '../../components/ActiveTag'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import SearchTable from '../../components/SearchTable'
import { formatRupiah } from '../../lib/format'
import { tariffs, tests } from './api'
import { kptlColumn } from './kptl'
import KptlSuggestions from './KptlSuggestions'
import ReferenceForm from './ReferenceForm'
import TariffForm from './TariffForm'
import TestForm from './TestForm'

const statusColumn = { title: 'Status', dataIndex: 'isActive', render: (active) => <ActiveTag active={active} /> }
const editColumn = (onEdit) => ({
  title: 'Aksi',
  render: (_, item) => <Button size="small" onClick={() => onEdit(item)}>Ubah</Button>,
})

function GeneralTab() {
  const [editing, setEditing] = useState(null) // null: tertutup, {}: tambah, {id}: ubah
  const list = tariffs.useList()

  const columns = [
    { title: 'Layanan', dataIndex: 'name', render: (name) => <strong>{name}</strong> },
    kptlColumn,
    { title: 'Harga', dataIndex: 'price', align: 'right', render: formatRupiah },
    statusColumn,
    editColumn(setEditing),
  ]

  return (
    <>
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <SearchTable
        query={list}
        columns={columns}
        textOf={(t) => `${t.name} ${t.kptlCode} ${t.kptlDisplay}`}
        label="Cari layanan"
        placeholder="Nama layanan atau kode KPTL"
        emptyText="Belum ada layanan"
        extra={
          <>
            <span className="tab-note">Konsultasi, tindakan, dan administrasi yang dipilih kasir.</span>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>Tambah layanan</Button>
          </>
        }
      />
      {editing && <TariffForm tariff={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

// Dinyalakan langsung dari tabel, karena daftar pemeriksaannya panjang.
function AvailabilitySwitch({ test }) {
  const { message } = App.useApp()
  const save = tests.useSave()
  const { id, price, kptlCode, isActive } = test
  return (
    <Switch
      size="small"
      checked={isActive}
      loading={save.isPending}
      aria-label={`${test.label} tersedia di klinik`}
      onChange={(checked) => save.mutate({ id, price, kptlCode, isActive: checked }, { onError: (error) => message.error(error.message) })}
    />
  )
}

function TestsTab({ kind }) {
  const isLab = kind === 'laboratory'
  const [editing, setEditing] = useState(null)
  const [referencing, setReferencing] = useState(null)
  const [activeOnly, setActiveOnly] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const list = tests.useList({ kind })
  const [group, setGroup] = useState('')
  const groups = [...new Set(list.data?.items.map((t) => t.group))]
  const suggested = list.data?.items.filter((t) => t.suggestedKptl) ?? []
  const isShown = (t) => (!group || t.group === group) && (!activeOnly || t.isActive)
  const shown = { ...list, data: list.data && { ...list.data, items: list.data.items.filter(isShown) } }

  const columns = [
    {
      title: 'Pemeriksaan',
      render: (_, { label, code }) => (
        <>
          <strong>{label}</strong>
          <br />
          <Typography.Text type="secondary">{code}</Typography.Text>
        </>
      ),
    },
    { title: 'Kelompok', dataIndex: 'group' },
    kptlColumn,
    {
      title: 'Harga',
      dataIndex: 'price',
      align: 'right',
      render: (price) => (price == null ? <Tag color="orange">Belum diisi</Tag> : formatRupiah(price)),
    },
    isLab && {
      title: 'Nilai rujukan',
      render: (_, { references }) => (references.length > 0 ? <Tag color="green">{new Set(references.map(({ item }) => item)).size} item terisi</Tag> : <Tag color="orange">Belum diisi</Tag>),
    },
    {
      title: 'Tersedia',
      render: (_, test) => <AvailabilitySwitch test={test} />,
    },
    {
      title: 'Aksi',
      render: (_, test) => (
        <Space size={4}>
          <Button size="small" onClick={() => setEditing(test)}>Ubah</Button>
          {isLab && <Button size="small" onClick={() => setReferencing(test)}>Rujukan</Button>}
        </Space>
      ),
    },
  ].filter(Boolean)

  return (
    <>
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <SearchTable
        query={shown}
        columns={columns}
        textOf={(t) => `${t.label} ${t.group} ${t.code} ${t.kptlCode} ${t.kptlDisplay}`}
        label="Cari pemeriksaan"
        placeholder="Nama, kelompok, atau kode pemeriksaan"
        emptyText="Tidak ada yang cocok"
        pagination={false}
        extra={
          <>
            <Select
              aria-label="Kelompok"
              options={[{ value: '', label: 'Semua kelompok' }, ...groups.map((name) => ({ value: name, label: name }))]}
              value={group}
              onChange={setGroup}
              popupMatchSelectWidth={false}
              style={{ minWidth: 180 }}
            />
            {suggested.length > 0 && (
              <Button icon={<BulbOutlined />} onClick={() => setReviewing(true)}>Isi {suggested.length} kode KPTL dari saran</Button>
            )}
            <Checkbox checked={activeOnly} onChange={(event) => setActiveOnly(event.target.checked)}>Hanya yang tersedia</Checkbox>
            <span className="tab-note">Nyalakan yang bisa dikerjakan di klinik Anda. Biayanya masuk otomatis ke kasir setelah hasilnya diisi.</span>
          </>
        }
      />
      {editing && <TestForm test={editing} onClose={() => setEditing(null)} />}
      {reviewing && <KptlSuggestions kind={kind} tests={suggested} onClose={() => setReviewing(false)} />}
      {referencing && <ReferenceForm test={referencing} onClose={() => setReferencing(null)} />}
    </>
  )
}

const TABS = [
  { key: 'umum', label: 'Layanan umum', children: <GeneralTab /> },
  { key: 'lab', label: 'Laboratorium', children: <TestsTab kind="laboratory" /> },
  { key: 'radiologi', label: 'Radiologi', children: <TestsTab kind="radiology" /> },
]

export default function TariffsPage() {
  const [params, setParams] = useSearchParams() // tab tetap terbuka saat halaman dimuat ulang
  return (
    <>
      <PageHeader
        title="Layanan dan Tarif"
        description="Harga layanan, lab, dan radiologi. Harga obat diatur di menu Obat dan Stok."
      />
      <Card>
        <Tabs
          items={TABS}
          activeKey={TABS.find(({ key }) => key === params.get('tab'))?.key ?? TABS[0].key}
          onChange={(tab) => setParams({ tab }, { replace: true })}
        />
      </Card>
    </>
  )
}

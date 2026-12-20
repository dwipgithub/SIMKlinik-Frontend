import { SearchOutlined, UserAddOutlined } from '@ant-design/icons'
import { App, Button, Card, Empty, Space, Typography } from 'antd'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import DataTable from '../../components/DataTable'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import { DEFAULT_PAGE_SIZE } from '../../components/pagination'
import SearchInput from '../../components/SearchInput'
import { can } from '../../lib/access'
import { formatAge, formatDate } from '../../lib/format'
import IhsCell from '../satusehat/IhsCell'
import { useIhsLookup } from '../satusehat/useIhsLookup'
import VisitForm from '../visits/VisitForm'
import { MIN_KEYWORD, patients } from './api'
import BirthReportForm from './BirthReportForm'
import PatientForm from './PatientForm'

const GENDERS = { male: 'Laki-laki', female: 'Perempuan' }

export default function PatientsPage({ user }) {
  const { message } = App.useApp()
  const [filter, setFilter] = useState({ search: '', page: 1, pageSize: DEFAULT_PAGE_SIZE })
  const [params, setParams] = useSearchParams()
  // null: tertutup, {}: tambah, {id}: ubah. Tombol "Daftarkan bayi" di kunjungan persalinan membuka form bayi.
  const [editing, setEditing] = useState(() => {
    const mother = params.get('ibu')
    const born = params.get('lahir')
    return mother ? { motherId: Number(mother), birthDate: born ? dayjs(born).format('YYYY-MM-DD') : undefined } : null
  })
  const [registering, setRegistering] = useState(null)
  const [reporting, setReporting] = useState(null)
  const [text, setText] = useState('')
  const searching = filter.search.length >= MIN_KEYWORD
  const list = patients.useList(filter, { enabled: searching })
  const ihs = useIhsLookup(patients)
  const canEdit = can(user, 'registration')

  // Alamat dibersihkan agar form bayi tidak terbuka lagi saat halaman dimuat ulang.
  useEffect(() => {
    if (params.has('ibu')) setParams({}, { replace: true })
  }, [params, setParams])

  const search = (value) => {
    setText(value)
    setFilter({ ...filter, search: value.trim(), page: 1 })
  }

  const handleSaved = (id, nik, fullName) => {
    const needsLookup = nik === 'bayi' ? !editing.ihsNumber : nik && (!editing.ihsNumber || editing.nik !== nik)
    if (!editing.id) search(fullName) // pasien baru langsung terlihat untuk didaftarkan
    setEditing(null)
    message.success('Data pasien tersimpan.')
    if (needsLookup) ihs.lookup(id)
  }

  const columns = [
    { title: 'No. RM', dataIndex: 'medicalRecordNumber' },
    {
      title: 'Nama',
      render: (_, p) => (
        <>
          <strong>{p.fullName}</strong>
          <br />
          <Typography.Text type="secondary">
            {p.nik || (p.motherName ? `Bayi dari ${p.motherName}` : 'Tanpa NIK')}
          </Typography.Text>
        </>
      ),
    },
    { title: 'Kelamin', dataIndex: 'gender', render: (gender) => GENDERS[gender] },
    {
      title: 'Tanggal lahir',
      dataIndex: 'birthDate',
      render: (date) => (
        <>
          {formatDate(date)}
          <br />
          <Typography.Text type="secondary">{formatAge(date)}</Typography.Text>
        </>
      ),
    },
    { title: 'Telepon', dataIndex: 'phone', render: (phone) => phone || '–' },
    { title: 'Nomor IHS', render: (_, p) => <IhsCell item={p} {...(canEdit && ihs)} /> },
    canEdit && {
      title: 'Aksi',
      render: (_, p) => (
        <Space size={4}>
          <Button size="small" type="primary" onClick={() => setRegistering(p)}>Daftarkan</Button>
          <Button size="small" onClick={() => setEditing(p)}>Ubah</Button>
          {p.motherId > 0 && <Button size="small" onClick={() => setReporting(p)}>Akta lahir</Button>}
        </Space>
      ),
    },
  ].filter(Boolean)

  return (
    <>
      <PageHeader
        title="Pasien"
        description="Cari dulu sebelum menambah, agar rekam medis tidak ganda."
        actions={
          canEdit && (
            <Button type="primary" icon={<UserAddOutlined />} onClick={() => setEditing({})}>Tambah pasien</Button>
          )
        }
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <Card>
        <SearchInput
          placeholder="Nama, NIK, atau nomor rekam medis"
          label="Cari pasien"
          autoFocus
          value={text}
          onChange={(event) => setText(event.target.value)}
          onSearch={search}
          style={{ marginBottom: 10 }}
        />
        {searching ? (
          <DataTable
            query={list}
            columns={columns}
            emptyText="Pasien tidak ditemukan"
            pagination={{ current: filter.page, pageSize: filter.pageSize, onChange: (page, pageSize) => setFilter({ ...filter, page, pageSize }) }}
          />
        ) : (
          <Empty
            className="search-first"
            image={<SearchOutlined />}
            description={filter.search ? `Ketik minimal ${MIN_KEYWORD} huruf.` : 'Cari pasien untuk menampilkan datanya.'}
          />
        )}
      </Card>
      {reporting && <BirthReportForm baby={reporting} onClose={() => setReporting(null)} />}
      {registering && <VisitForm patient={registering} onClose={() => setRegistering(null)} />}
      {editing && <PatientForm patient={editing} onClose={() => setEditing(null)} onSaved={handleSaved} />}
    </>
  )
}

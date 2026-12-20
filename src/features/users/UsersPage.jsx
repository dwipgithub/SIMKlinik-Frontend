import { PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Popconfirm, Space, Tag, Typography } from 'antd'
import { useState } from 'react'
import ActiveTag from '../../components/ActiveTag'
import ErrorAlert from '../../components/ErrorAlert'
import PageHeader from '../../components/PageHeader'
import SearchTable from '../../components/SearchTable'
import { ROLES } from '../../lib/roles'
import { users } from './api'
import UserFormModal from './UserFormModal'

export default function UsersPage({ user: currentUser }) {
  const { message, modal } = App.useApp()
  const list = users.useList()
  const resetPassword = users.useAction('reset-password')
  const [editing, setEditing] = useState(null) // null: tertutup, {}: tambah, {id}: ubah

  const showPassword = (password) =>
    modal.success({
      title: 'Password sementara',
      content: (
        <>
          <p>Sampaikan langsung kepada pengguna. Password ini hanya ditampilkan sekali dan wajib diganti saat masuk.</p>
          <Typography.Text code copyable style={{ fontSize: 18 }}>{password}</Typography.Text>
        </>
      ),
      okText: 'Sudah dicatat',
    })

  const handleSaved = (result) => {
    setEditing(null)
    if (result?.temporaryPassword) showPassword(result.temporaryPassword)
    else message.success('Perubahan tersimpan.')
  }

  const columns = [
    {
      title: 'Nama',
      render: (_, user) => (
        <>
          <strong>{user.fullName}</strong>
          <br />
          <Typography.Text type="secondary">{user.username}</Typography.Text>
        </>
      ),
    },
    { title: 'Peran', dataIndex: 'role', render: (role) => <Tag color={ROLES[role].color}>{ROLES[role].label}</Tag> },
    {
      title: 'Status',
      dataIndex: 'isActive',
      render: (active) => <ActiveTag active={active} />,
    },
    {
      title: 'Aksi',
      render: (_, user) => (
        <Space>
          <Button size="small" onClick={() => setEditing(user)}>Ubah</Button>
          {user.id !== currentUser.id && (
            <Popconfirm
              title="Reset password?"
              description={`${user.fullName} akan keluar dari semua perangkat.`}
              okText="Reset"
              cancelText="Batal"
              onConfirm={() =>
                resetPassword.mutateAsync(user.id).then(
                  (result) => showPassword(result.temporaryPassword),
                  (e) => message.error(e.message),
                )
              }
            >
              <Button size="small">Reset password</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Pengguna"
        description="Kelola akun dan hak akses petugas klinik."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing({})}>Tambah pengguna</Button>}
      />
      <ErrorAlert error={list.error} onRetry={list.refetch} />
      <Card>
        <SearchTable
          query={list}
          columns={columns}
          textOf={(u) => `${u.fullName} ${u.username} ${ROLES[u.role].label}`}
          label="Cari pengguna"
          placeholder="Nama, username, atau peran"
          emptyText="Belum ada pengguna"
        />
      </Card>
      {editing && (
        <UserFormModal
          user={editing}
          isSelf={editing.id === currentUser.id}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </>
  )
}

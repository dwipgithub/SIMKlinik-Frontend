import { BulbOutlined } from '@ant-design/icons'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { App, Modal, Table, Typography } from 'antd'
import { useState } from 'react'
import { api } from '../../api/client'
import ErrorAlert from '../../components/ErrorAlert'
import ModalHeading from '../../components/ModalHeading'

const COLUMNS = [
  { title: 'Pemeriksaan', dataIndex: 'label', render: (label) => <strong>{label}</strong> },
  {
    title: 'Saran kode KPTL',
    dataIndex: 'suggestedKptl',
    render: ({ code, display }) => <>{display}<br /><Typography.Text type="secondary">{code}</Typography.Text></>,
  },
]

// Saran diperiksa admin dulu, karena kodenya dipakai untuk tagihan dan klaim.
export default function KptlSuggestions({ kind, tests, onClose }) {
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState(() => tests.map(({ code }) => code))
  const save = useMutation({
    mutationFn: () => api.post(`/tests/${kind}/kptl`, { codes: selected }),
    onSuccess: () => {
      queryClient.invalidateQueries()
      message.success(`${selected.length} kode KPTL terisi.`)
      onClose()
    },
  })

  return (
    <Modal
      open
      width={760}
      title={<ModalHeading icon={<BulbOutlined />} title="Saran kode KPTL" description="Periksa dulu, lalu hapus centang yang tidak sesuai." />}
      okText={`Pakai ${selected.length} kode`}
      cancelText="Batal"
      okButtonProps={{ disabled: selected.length === 0 }}
      confirmLoading={save.isPending}
      onOk={() => save.mutate()}
      onCancel={onClose}
    >
      <ErrorAlert error={save.error} />
      <Table
        rowKey="code"
        columns={COLUMNS}
        dataSource={tests}
        pagination={false}
        scroll={{ y: 420, x: 'max-content' }}
        rowSelection={{ selectedRowKeys: selected, onChange: setSelected }}
      />
    </Modal>
  )
}

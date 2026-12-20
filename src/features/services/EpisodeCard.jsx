import { CalendarOutlined } from '@ant-design/icons'
import { App, Button, Card, DatePicker, Form, InputNumber, Select } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { createResource } from '../../api/resource'
import FormModal from '../../components/FormModal'
import FormSection from '../../components/FormSection'
import { formatDate } from '../../lib/format'
import { visits } from '../visits/api'

const episodes = createResource('episodes')
const API_DATE = 'YYYY-MM-DD'

const KINDS = {
  pnc: {
    title: 'Masa nifas',
    codes: [['KF1', '6 jam sampai hari ke-2'], ['KF2', 'hari ke-3 sampai ke-7'], ['KF3', 'hari ke-8 sampai ke-28'], ['KF4', 'hari ke-29 sampai ke-42']],
  },
  neonatal: {
    title: 'Masa neonatus',
    codes: [['KN1', '6 jam sampai hari ke-2'], ['KN2', 'hari ke-3 sampai ke-7'], ['KN3', 'hari ke-8 sampai ke-28']],
  },
}

const END_REASONS = {
  pnc: [{ value: 'completed', label: 'Masa nifas selesai' }, { value: 'death', label: 'Ibu meninggal' }, { value: 'lost', label: 'Kehilangan kontak' }],
  neonatal: [{ value: 'completed', label: 'Masa neonatus selesai' }, { value: 'death', label: 'Bayi meninggal' }, { value: 'lost', label: 'Kehilangan kontak' }],
}

function EndForm({ id, kind, onClose }) {
  const save = episodes.useSubmit('end')
  return (
    <FormModal
      icon={<CalendarOutlined />}
      title={`Tutup ${KINDS[kind].title.toLowerCase()}`}
      save={save}
      onClose={onClose}
      onSubmit={({ endedOn, reason }) => save.mutate({ id, reason, endedOn: endedOn.format(API_DATE) }, { onSuccess: onClose })}
    >
      <FormSection>
        <Form.Item name="reason" className="span-6" label="Alasan" rules={[{ required: true, message: 'Pilih alasan' }]}>
          <Select options={END_REASONS[kind]} />
        </Form.Item>
        <Form.Item name="endedOn" className="span-6" label="Tanggal berakhir" rules={[{ required: true, message: 'Isi tanggal' }]}>
          <DatePicker format={['DD-MM-YYYY', 'DDMMYYYY']} maxDate={dayjs()} style={{ width: '100%' }} />
        </Form.Item>
      </FormSection>
    </FormModal>
  )
}

// Episode nifas atau neonatus. Ditutup otomatis setelah 42 atau 28 hari jika tidak ditutup petugas.
export default function EpisodeCard({ visit, episode, readOnly }) {
  const { message } = App.useApp()
  const save = visits.useSubmit('episode', 'put')
  const [ending, setEnding] = useState(false)
  const kind = KINDS[visit.serviceType]
  if (!kind) return null
  const isNifas = visit.serviceType === 'pnc'
  const linked = episode?.id > 0

  const facts = linked && [
    [isNifas ? 'Tanggal persalinan' : 'Tanggal lahir', formatDate(episode.startedOn)],
    ['Hari ke', episode.day],
    isNifas && ['Status', `G${episode.gravida}P${episode.partus}A${episode.abortus}`],
    ['Kunjungan', visit.visitCode || 'Di luar jadwal'],
    [episode.endedOn ? 'Berakhir' : 'Berakhir otomatis', formatDate(episode.endedOn || episode.endsOn)],
  ].filter(Boolean)

  const submit = ({ startedOn, ...values }) =>
    save.mutate({ id: visit.id, ...values, startedOn: startedOn?.format(API_DATE) ?? '', visitCode: values.visitCode ?? '' }, {
      onSuccess: () => message.success('Data kunjungan tersimpan.'),
      onError: (error) => message.error(error.message),
    })

  const codes = [
    ...kind.codes.map(([code, range]) => ({ value: code, label: `${code} (${range})` })),
    { value: '', label: 'Di luar jadwal' },
  ]

  return (
    <Card
      title={kind.title}
      extra={linked && !episode.endedOn && <Button onClick={() => setEnding(true)}>Tutup episode</Button>}
    >
      {facts && (
        <dl className="patient-banner" style={{ margin: readOnly ? 0 : '0 0 12px' }}>
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      )}
      {!readOnly && (
        <Form
          name="episode"
          layout="vertical"
          initialValues={{
            ...episode,
            startedOn: episode?.startedOn && dayjs(episode.startedOn),
            visitCode: linked ? visit.visitCode : episode?.suggestedCode ?? '',
          }}
          onFinish={submit}
        >
          {!linked && episode && <p className="form-description">Isian di bawah diusulkan dari data yang sudah tercatat. Periksa lalu simpan.</p>}
          <div className="catalog-grid">
            {isNifas && (
              <>
                <Form.Item name="startedOn" label="Tanggal persalinan" rules={[{ required: true, message: 'Isi tanggal persalinan' }]}>
                  <DatePicker format={['DD-MM-YYYY', 'DDMMYYYY']} maxDate={dayjs()} style={{ width: '100%' }} />
                </Form.Item>
                {['gravida', 'partus', 'abortus'].map((name) => (
                  <Form.Item key={name} name={name} label={name[0].toUpperCase() + name.slice(1)} rules={[{ required: true, message: `Isi ${name}` }]}>
                    <InputNumber min={name === 'gravida' ? 1 : 0} max={25} precision={0} style={{ width: '100%' }} />
                  </Form.Item>
                ))}
              </>
            )}
            <Form.Item name="visitCode" label="Kunjungan ke" extra="Setiap kode hanya dipakai sekali per episode.">
              <Select options={codes} />
            </Form.Item>
          </div>
          <Button htmlType="submit" loading={save.isPending}>Simpan data kunjungan</Button>
        </Form>
      )}
      {ending && <EndForm id={episode.id} kind={visit.serviceType} onClose={() => setEnding(false)} />}
    </Card>
  )
}

import { CheckCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Collapse, Empty, Form, Space, Tabs, Tag } from 'antd'
import { useState } from 'react'
import CatalogField from '../catalog/CatalogField'
import { babyPrefix, fieldsOf, formsFor, isShown, toForm, toValues, useCatalog } from '../catalog/api'
import { visits } from '../visits/api'
import FormSummary, { DerivedTags, MAX_BABIES } from './FormSummary'

// Kelompokkan isian menurut subjudul "group".
function groupsOf(fields) {
  const groups = []
  for (const def of fields) {
    const last = groups.at(-1)
    if (last && last.title === (def.group ?? '')) last.fields.push(def)
    else groups.push({ title: def.group ?? '', fields: [def] })
  }
  return groups
}

function FieldGroup({ def, prefix }) {
  const name = prefix + def.key
  const extra = []
  if (def.note) {
    extra.push(
      <Form.Item key="note" noStyle dependencies={[name]}>
        {({ getFieldValue }) => {
          const value = getFieldValue(name)
          const show = [].concat(value ?? []).some((v) => def.note.when.includes(String(v)))
          return show && <CatalogField def={{ type: 'text', label: def.note.label }} name={`${name}Note`} />
        }}
      </Form.Item>,
    )
  }
  if (def.type === 'panel') {
    return (
      <fieldset className="panel-field">
        <legend>{def.label}</legend>
        <div className="panel-grid">
          {def.components.map((c) => <CatalogField key={c.key} def={c} name={`${name}.${c.key}`} />)}
        </div>
        {def.interpretations && (
          <CatalogField def={{ type: 'choice', label: 'Kesimpulan', options: def.interpretations }} name={`${name}Interp`} />
        )}
      </fieldset>
    )
  }
  const field = (
    <>
      <CatalogField def={def} name={name} />
      {def.interpretations && (
        <CatalogField def={{ type: 'choice', label: `Kesimpulan ${def.label}`, options: def.interpretations }} name={`${name}Interp`} />
      )}
      {def.components?.map((c) => (
        <Conditional key={c.key} def={c} prefix={prefix}><CatalogField def={c} name={`${name}.${c.key}`} /></Conditional>
      ))}
      {extra}
    </>
  )
  return field
}

// Menampilkan isian hanya jika syarat "when"-nya terpenuhi.
function Conditional({ def, prefix, children }) {
  if (!def.when) return children
  const source = prefix + def.when.key
  return (
    <Form.Item noStyle dependencies={[source]}>
      {({ getFieldValue }) => def.when.values.includes(String(getFieldValue(source) ?? '')) && children}
    </Form.Item>
  )
}

function FormBody({ form, prefix, question }) {
  if (question) {
    return form.fields.map((def) => (
      <Conditional key={def.key} def={def} prefix={prefix}><CatalogField def={def} name={prefix + def.key} question /></Conditional>
    ))
  }
  return groupsOf(form.fields).map(({ title, fields }) => (
    <div key={title || 'utama'}>
      {title && <h4 className="form-group-title">{title}</h4>}
      <div className="catalog-grid">
        {fields.map((def) => (
          <Conditional key={def.key} def={def} prefix={prefix}>
            {def.type === 'panel' || def.type === 'medicine' || def.type === 'multi'
              ? <div className="catalog-wide"><FieldGroup def={def} prefix={prefix} /></div>
              : <div><FieldGroup def={def} prefix={prefix} /></div>}
          </Conditional>
        ))}
      </div>
    </div>
  ))
}

// Satu formulir (untuk satu bayi jika formulirnya berulang), dengan tombol simpan sendiri.
function ServiceForm({ visitId, form, prefixes, values, defaults, onDirty }) {
  const { message } = App.useApp()
  const [antForm] = Form.useForm()
  const save = visits.useSubmit(`forms/${form.key}`, 'put')
  const fields = prefixes.flatMap((p) => fieldsOf(form, p))
  const saved = Object.keys(values).some((name) => fields.some(([n]) => n === name))
  const initial = toForm(fields, saved ? values : { ...defaults, ...values })
  const normals = form.fields.filter((d) => d.normal)

  const fillNormal = () => {
    const update = {}
    for (const prefix of prefixes) {
      for (const def of normals) {
        if (antForm.getFieldValue(prefix + def.key) == null) update[prefix + def.key] = def.normal
      }
    }
    antForm.setFieldsValue(update)
    onDirty(true)
  }

  const submit = (all) => {
    const shown = toValues(fields, all)
    // Isian yang disembunyikan syaratnya tidak ikut disimpan.
    for (const prefix of prefixes) {
      for (const def of form.fields) {
        if (!isShown(def, shown, prefix)) {
          for (const [name] of fieldsOf({ fields: [def] }, prefix)) delete shown[name]
        }
      }
    }
    save.mutate({ id: visitId, ...shown }, {
      onSuccess: () => {
        onDirty(false)
        message.success(`${form.title} tersimpan.`)
      },
      onError: (error) => message.error(error.message),
    })
  }

  return (
    <Form
      form={antForm}
      name={form.key}
      layout="vertical"
      initialValues={initial}
      onValuesChange={() => onDirty(true)}
      onFinish={submit}
      scrollToFirstError
    >
      {prefixes.length === 1
        ? <FormBody form={form} prefix={prefixes[0]} question={form.layout === 'questions'} />
        : (
          <Tabs
            items={prefixes.map((prefix, i) => ({
              key: prefix || 'b1',
              label: `Bayi ${i + 1}`,
              forceRender: true,
              children: <FormBody form={form} prefix={prefix} />,
            }))}
          />
        )}
      <Space wrap>
        <Button type="primary" htmlType="submit" loading={save.isPending}>Simpan</Button>
        {normals.length > 0 && <Button onClick={fillNormal}>Isi normal untuk yang kosong</Button>}
      </Space>
    </Form>
  )
}

function countFilled(form, values) {
  const names = new Set(fieldsOf(form).map(([n]) => n.replace(/^b\d\./, '')))
  return Object.keys(values).filter((k) => names.has(k.replace(/^b\d\./, ''))).length
}

// Semua formulir tambahan sesuai jenis layanan kunjungan, misalnya riwayat, ANC, persalinan, atau MCU.
export default function ServiceForms({ visit, values, defaults, derived, readOnly, unsaved, onUnsavedChange }) {
  const { data: catalog } = useCatalog()
  const [babies, setBabies] = useState(() => {
    let count = 1
    for (let n = 2; n <= MAX_BABIES; n++) if (Object.keys(values).some((k) => k.startsWith(babyPrefix(n)))) count = n
    return count
  })
  if (!catalog) return <Card loading />
  const forms = formsFor(catalog, visit)
  if (!forms.length) return null

  if (readOnly) {
    const filled = forms.filter((f) => countFilled(f, values) || derived.some((d) => d.form === f.key))
    if (!filled.length) return null
    return (
      <Card title="Isian layanan">
        {filled.map((f) => (
          <section key={f.key} className="summary-section">
            <h4 className="form-group-title">{f.title}</h4>
            <FormSummary form={f} values={values} derived={derived.filter((d) => d.form === f.key)} />
          </section>
        ))}
      </Card>
    )
  }

  const setDirty = (key) => (dirty) => onUnsavedChange((current) => {
    const next = new Set(current)
    if (dirty) next.add(key)
    else next.delete(key)
    return next
  })

  const items = forms.map((form) => {
    const filled = countFilled(form, values)
    const suggested = !filled && fieldsOf(form).some(([name]) => defaults?.[name] != null)
    const prefixes = [...Array(form.repeat ? babies : 1).keys()].map((i) => babyPrefix(i + 1))
    return {
      key: form.key,
      forceRender: true,
      label: (
        <span className="form-panel-title">
          {form.title}
          {unsaved.has(form.key) || suggested
            ? <Tag color="orange">{suggested ? 'Diisi otomatis, belum disimpan' : 'Belum disimpan'}</Tag>
            : filled > 0 && <Tag color="green" icon={<CheckCircleOutlined />}>Terisi</Tag>}
          {form.fields.some((d) => d.required) && !filled && <Tag color="red">Wajib</Tag>}
        </span>
      ),
      extra: form.repeat && babies < MAX_BABIES && (
        <Button size="small" icon={<PlusOutlined />} onClick={(e) => { e.stopPropagation(); setBabies(babies + 1) }}>Bayi kembar</Button>
      ),
      children: (
        <>
          {form.description && <p className="form-description">{form.description}</p>}
          <DerivedTags items={derived.filter((d) => d.form === form.key)} />
          <ServiceForm
            key={`${prefixes.length}-${JSON.stringify(values)}`}
            visitId={visit.id}
            form={form}
            prefixes={prefixes}
            values={values}
            defaults={defaults ?? {}}
            onDirty={setDirty(form.key)}
          />
        </>
      ),
    }
  })

  return (
    <Card title="Isian layanan" styles={{ body: { padding: 0 } }}>
      {items.length ? <Collapse ghost items={items} defaultActiveKey={forms.filter((f) => f.fields.some((d) => d.required || defaults?.[d.key] != null)).map((f) => f.key)} /> : <Empty />}
    </Card>
  )
}

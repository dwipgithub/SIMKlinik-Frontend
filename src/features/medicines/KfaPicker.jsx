import { CheckCircleFilled, EditOutlined, SearchOutlined, SwapOutlined } from '@ant-design/icons'
import { Button, Input, Tag } from 'antd'
import { useState } from 'react'
import SearchSelect from '../../components/SearchSelect'

const details = (product) => [product.dosageForm, product.manufacturer].filter(Boolean).join(' · ')

// Isian kode KFA: dicari dari daftar resmi, atau diketik sendiri. `onPick` menerima produk yang dipilih,
// `onClear` mengosongkan isian tanpa memunculkan galat.
export default function KfaPicker({ id, value, onChange, onPick, onClear }) {
  const [product, setProduct] = useState(null)
  const [manual, setManual] = useState(false)

  if (product) {
    return (
      <div className="kfa-card">
        <CheckCircleFilled className="kfa-card-icon" />
        <div className="kfa-card-body">
          <strong>{product.name}</strong>
          <span className="kfa-detail"><Tag color="blue">KFA {product.kfaCode}</Tag>{details(product)}</span>
        </div>
        <Button
          size="small"
          icon={<SwapOutlined />}
          onClick={() => {
            setProduct(null)
            onClear()
          }}
        >
          Ganti
        </Button>
      </div>
    )
  }

  const toggleManual = () => {
    setManual(!manual)
    onClear()
  }
  return (
    <>
      {manual ? (
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={8}
          inputMode="numeric"
          placeholder="8 angka, misalnya 93002225"
          autoFocus
        />
      ) : (
        <SearchSelect
          id={id}
          path="kfa"
          minLength={3}
          value={null}
          prefix={<SearchOutlined />}
          placeholder="Ketik nama obat atau vaksin, misalnya paracetamol 500"
          toOption={(item) => ({ value: item.kfaCode, label: item.name, product: item })}
          optionRender={({ data }) => (
            <div className="kfa-option">
              <span className="kfa-option-name">{data.product.name}</span>
              <span className="kfa-detail">{[data.product.kfaCode, details(data.product)].filter(Boolean).join(' · ')}</span>
            </div>
          )}
          onChange={(_, option) => {
            setProduct(option.product)
            onChange(option.product.kfaCode)
            onPick(option.product)
          }}
          style={{ width: '100%' }}
        />
      )}
      <Button type="link" size="small" className="kfa-toggle" icon={manual ? <SearchOutlined /> : <EditOutlined />} onClick={toggleManual}>
        {manual ? 'Cari di daftar KFA' : 'Ketik kode sendiri'}
      </Button>
    </>
  )
}

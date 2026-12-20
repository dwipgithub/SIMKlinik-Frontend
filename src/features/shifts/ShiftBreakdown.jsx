import { formatNumber, formatRupiah } from '../../lib/format'
import { PAYMENT_METHODS } from '../billing/api'

const signed = (amount) => `${amount < 0 ? '−' : '+'} ${formatRupiah(Math.abs(amount))}`

// Dari mana uang di laci seharusnya berasal, lalu pembayaran yang tidak lewat laci.
export default function ShiftBreakdown({ shift: { openingCash, payments, entries, expectedCash } }) {
  const cash = payments.find(({ method }) => method === 'tunai')
  const others = payments.filter(({ method }) => method !== 'tunai')
  const count = ({ invoices }) => `${formatNumber(invoices)} kuitansi`
  return (
    <table className="shift-table">
      <tbody>
        <tr><td>Modal awal</td><td>{formatRupiah(openingCash)}</td></tr>
        <tr><td>Pembayaran tunai{cash && ` (${count(cash)})`}</td><td>{signed(cash?.total ?? 0)}</td></tr>
        {entries.map(({ id, amount, note }) => <tr key={id}><td>{note}</td><td>{signed(amount)}</td></tr>)}
        <tr className="shift-total"><td>Seharusnya di laci</td><td>{formatRupiah(expectedCash)}</td></tr>
        {others.map((p) => (
          <tr key={p.method} className="shift-other"><td>{PAYMENT_METHODS[p.method]} ({count(p)}), tidak lewat laci</td><td>{formatRupiah(p.total)}</td></tr>
        ))}
      </tbody>
    </table>
  )
}

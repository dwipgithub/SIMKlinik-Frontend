import Brand from '../../components/Brand'
import { useClinic } from './api'

// Kop dari isian yang diberikan, dipakai juga untuk pratinjau.
export function LetterheadView({ name, address, phone, email, licenseNumber, logo }) {
  const contact = [phone && `Telp. ${phone}`, email].filter(Boolean).join(' · ')
  return (
    <header className="letterhead">
      {logo && <img src={logo} alt="" />}
      <div>
        <strong>{name}</strong>
        {address && <span>{address}</span>}
        {contact && <span>{contact}</span>}
        {licenseNumber && <span>Izin {licenseNumber}</span>}
      </div>
    </header>
  )
}

// Kop dokumen yang dicetak. Nama aplikasi dipakai selama profil klinik belum diisi.
export default function Letterhead() {
  const { data, isPending } = useClinic()
  if (isPending) return null
  return data?.name ? <LetterheadView {...data} /> : <Brand />
}

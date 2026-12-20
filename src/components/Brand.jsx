// Logo dan nama aplikasi. `dark` untuk latar terang, `compact` hanya menampilkan logo.
export default function Brand({ compact, dark }) {
  return (
    <div className={`brand${dark ? ' brand-dark' : ''}`}>
      <span className="brand-mark"><img src="/logo.svg" alt="" /></span>
      {!compact && (
        <span className="brand-name">
          SIMKlinik
          <small>Sistem Informasi Klinik</small>
        </span>
      )}
    </div>
  )
}

// Kartu berisi sekelompok isian, dengan 12 kolom. Isian memakai lebar penuh, kecuali diberi
// className "span-3" sampai "span-9". Di layar HP, isian kembali ke lebar penuh (span-3 menjadi setengah).
export default function FormSection({ title, children }) {
  return (
    <section className="form-section">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  )
}

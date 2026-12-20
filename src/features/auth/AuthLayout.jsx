import Brand from '../../components/Brand'
import FlowScene from './FlowScene'

// Kerangka halaman masuk dan ganti password. `note` adalah petunjuk kecil di dasar kartu.
export default function AuthLayout({ icon, title, description, note, children }) {
  return (
    <div className="auth">
      <section className="auth-hero glass-dark">
        <Brand />
        <FlowScene />
        <div className="auth-hero-text">
          <h1>Pelayanan klinik yang rapi dan terhubung.</h1>
          <p>Satu tempat untuk mengelola pelayanan klinik, dirancang untuk terintegrasi dengan SATUSEHAT.</p>
        </div>
      </section>
      <div className="auth-panel glass">
        <main className="auth-card">
          <header className="auth-heading">
            <span className="auth-badge">{icon}</span>
            <div>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          </header>
          {children}
          {note && <p className="auth-note">{note}</p>}
        </main>
      </div>
    </div>
  )
}

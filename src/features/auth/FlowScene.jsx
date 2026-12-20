import { CloudSyncOutlined, ExperimentOutlined, IdcardOutlined, SolutionOutlined } from '@ant-design/icons'
import { PillIcon } from '../../components/icons'

// Posisi dalam persen dari bidang gambar 520 x 290. `path` menghubungkan layanan ke klinik.
const SERVICES = [
  { label: 'Pendaftaran', icon: <IdcardOutlined />, top: 10, path: 'M150 29 C215 29 205 145 262 145' },
  { label: 'Pemeriksaan', icon: <SolutionOutlined />, top: 37, path: 'M150 107 C205 107 210 145 262 145' },
  { label: 'Lab, radiologi', icon: <ExperimentOutlined />, top: 63, path: 'M150 183 C205 183 210 145 262 145' },
  { label: 'Farmasi', icon: <PillIcon />, top: 90, path: 'M150 261 C215 261 205 145 262 145' },
]
const OUT = 'M262 145 L440 145'

// Hiasan halaman masuk: data dari tiap layanan mengalir ke klinik, lalu ke SATUSEHAT.
export default function FlowScene() {
  return (
    <div className="flow" aria-hidden="true">
      <svg viewBox="0 0 520 290">
        {[...SERVICES.map(({ path }) => path), OUT].map((path, i) => (
          <g key={path}>
            <path d={path} className="flow-line" />
            <path d={path} pathLength="100" className="flow-pulse" style={{ animationDelay: `${i === SERVICES.length ? 1.1 : i * 0.75}s` }} />
          </g>
        ))}
      </svg>
      {SERVICES.map(({ label, icon, top }, i) => (
        <span key={label} className="flow-node" style={{ top: `${top}%`, animationDelay: `${0.35 + i * 0.1}s` }}>{icon}{label}</span>
      ))}
      <span className="flow-hub"><img src="/logo.svg" alt="" /></span>
      <span className="flow-target"><CloudSyncOutlined />SATUSEHAT</span>
    </div>
  )
}

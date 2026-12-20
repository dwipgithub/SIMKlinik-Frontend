import { ApartmentOutlined, BankOutlined, BarChartOutlined, CloudSyncOutlined, ContainerOutlined, EnvironmentOutlined, ExperimentOutlined, HistoryOutlined, HomeOutlined, IdcardOutlined, SafetyCertificateOutlined, ScanOutlined, ScheduleOutlined, TagsOutlined, WalletOutlined, TeamOutlined } from '@ant-design/icons'
import { PillIcon, StethoscopeIcon } from './components/icons'
import { lazy } from 'react'
import { can } from './lib/access'

const PARENT_ICONS = { Laporan: <BarChartOutlined /> }

// Daftar halaman sekaligus menu. `access` berisi hak akses yang membukanya (salah satu cukup);
// tanpa `access`, halaman terbuka untuk semua pengguna.
// `hidden` berarti tidak muncul di menu. Hak akses sebenarnya dijaga backend di internal/server/server.go.
const ROUTES = [
  { path: '/', label: 'Beranda', icon: <HomeOutlined />, Page: lazy(() => import('./features/home/HomePage')) },
  {
    path: '/kunjungan', label: 'Antrean', icon: <ScheduleOutlined />, group: 'Pelayanan',
    access: ['visits'], Page: lazy(() => import('./features/visits/VisitsPage')),
  },
  {
    path: '/kunjungan/:id', hidden: true,
    access: ['exam'], Page: lazy(() => import('./features/exam/ExamPage')),
  },
  {
    path: '/kunjungan/:id/mcu', hidden: true,
    access: ['exam'], Page: lazy(() => import('./features/mcu/McuReportPage')),
  },
  {
    path: '/laboratorium', label: 'Laboratorium', icon: <ExperimentOutlined />, group: 'Pelayanan',
    access: ['laboratory'], Page: lazy(() => import('./features/orders/OrdersPage')),
  },
  {
    path: '/radiologi', label: 'Radiologi', icon: <ScanOutlined />, group: 'Pelayanan',
    access: ['radiology'], Page: lazy(() => import('./features/orders/OrdersPage')),
  },
  {
    path: '/hasil-lab/:id', hidden: true,
    access: ['exam', 'laboratory'], Page: lazy(() => import('./features/orders/LabReportPage')),
  },
  {
    path: '/resep', label: 'Resep', icon: <ContainerOutlined />, group: 'Pelayanan',
    access: ['prescriptions'], Page: lazy(() => import('./features/prescriptions/PrescriptionsPage')),
  },
  {
    path: '/resep/:id', hidden: true,
    access: ['prescriptions', 'exam'], Page: lazy(() => import('./features/prescriptions/PrescriptionPrintPage')),
  },
  {
    path: '/obat/:id', hidden: true,
    access: ['medicines'], Page: lazy(() => import('./features/medicines/StockCardPage')),
  },
  {
    path: '/obat', label: 'Obat dan Stok', icon: <PillIcon />, group: 'Pelayanan',
    access: ['medicines'], Page: lazy(() => import('./features/medicines/MedicinesPage')),
  },
  {
    path: '/kasir', label: 'Kasir', icon: <WalletOutlined />, group: 'Pelayanan',
    access: ['cashier'], Page: lazy(() => import('./features/billing/BillsPage')),
  },
  {
    path: '/kasir/kuitansi/:id', hidden: true,
    access: ['cashier'], Page: lazy(() => import('./features/billing/InvoicePage')),
  },
  {
    path: '/kasir/shift', hidden: true,
    access: ['cashier'], Page: lazy(() => import('./features/shifts/ShiftsPage')),
  },
  {
    path: '/kasir/shift/:id', hidden: true,
    access: ['cashier'], Page: lazy(() => import('./features/shifts/ShiftPage')),
  },
  {
    path: '/pasien', label: 'Pasien', icon: <IdcardOutlined />, group: 'Pelayanan',
    access: ['patients'], Page: lazy(() => import('./features/patients/PatientsPage')),
  },
  {
    path: '/klinik', label: 'Profil Klinik', icon: <BankOutlined />, group: 'Data klinik',
    access: ['clinic'], Page: lazy(() => import('./features/clinic/ClinicPage')),
  },
  {
    path: '/poli', label: 'Poli', icon: <ApartmentOutlined />, group: 'Data klinik',
    access: ['units'], Page: lazy(() => import('./features/units/UnitsPage')),
  },
  {
    path: '/ruangan', label: 'Ruangan', icon: <EnvironmentOutlined />, group: 'Data klinik',
    access: ['locations'], Page: lazy(() => import('./features/locations/LocationsPage')),
  },
  {
    path: '/nakes', label: 'Tenaga Kesehatan', icon: <StethoscopeIcon />, group: 'Data klinik',
    access: ['practitioners'], Page: lazy(() => import('./features/practitioners/PractitionersPage')),
  },
  {
    path: '/tarif', label: 'Layanan dan Tarif', icon: <TagsOutlined />, group: 'Data klinik',
    access: ['tariffs'], Page: lazy(() => import('./features/tariffs/TariffsPage')),
  },
  {
    path: '/laporan', label: 'Ringkasan', parent: 'Laporan', group: 'Sistem',
    access: ['reports'], Page: lazy(() => import('./features/reports/ReportsPage')),
  },
  {
    path: '/laporan/kunjungan', label: 'Kunjungan', parent: 'Laporan', group: 'Sistem',
    access: ['visit-report'], Page: lazy(() => import('./features/reports/VisitReportPage')),
  },
  {
    path: '/laporan/pendapatan', label: 'Pendapatan', parent: 'Laporan', group: 'Sistem',
    access: ['revenue-report'], Page: lazy(() => import('./features/reports/RevenueReportPage')),
  },
  {
    path: '/satusehat', label: 'SATUSEHAT', icon: <CloudSyncOutlined />, group: 'Sistem',
    access: ['satusehat'], Page: lazy(() => import('./features/satusehat/SatusehatPage')),
  },
  {
    path: '/pengguna', label: 'Pengguna', icon: <TeamOutlined />, group: 'Sistem',
    access: ['users'], Page: lazy(() => import('./features/users/UsersPage')),
  },
  {
    path: '/hak-akses', label: 'Hak Akses', icon: <SafetyCertificateOutlined />, group: 'Sistem',
    access: ['access'], Page: lazy(() => import('./features/access/AccessPage')),
  },
  {
    path: '/audit', label: 'Riwayat Aktivitas', icon: <HistoryOutlined />, group: 'Sistem',
    access: ['audit'], Page: lazy(() => import('./features/audit/AuditPage')),
  },
]

export const routesFor = (user) => ROUTES.filter(({ access }) => !access || can(user, ...access))

const visibleFor = (user) => routesFor(user).filter(({ hidden }) => !hidden)

// Tautan cepat di Beranda.
export const shortcutsFor = (user) =>
  visibleFor(user)
    .filter(({ path }) => path !== '/')
    .map(({ parent, label, icon, ...route }) => ({
      ...route, label: parent ? `${parent} ${label}` : label, icon: parent ? PARENT_ICONS[parent] : icon,
    }))

const childOf = (items, key, create) => {
  const existing = items.find((item) => item.key === key)
  if (existing) return existing.children
  const item = { key, ...create(), children: [] }
  items.push(item)
  return item.children
}

// Menu dikelompokkan menurut `group`. Halaman dengan `parent` masuk ke submenu bernama itu.
export function menuFor(user) {
  const items = []
  for (const { path, label, icon, group, parent } of visibleFor(user)) {
    let target = items
    if (group) target = childOf(target, group, () => ({ type: 'group', label: group }))
    if (parent) target = childOf(target, parent, () => ({ label: parent, icon: PARENT_ICONS[parent] }))
    target.push({ key: path, label, icon })
  }
  return items
}

// Menu yang aktif untuk sebuah alamat, misalnya /kasir untuk /kasir/kuitansi/3.
export const activeRoute = (user, pathname) =>
  visibleFor(user)
    .filter(({ path }) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((a, b) => b.path.length - a.path.length)[0]

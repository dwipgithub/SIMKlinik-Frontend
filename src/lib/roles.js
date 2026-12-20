export const ROLES = {
  admin: { label: 'Admin', color: 'purple' },
  pendaftaran: { label: 'Pendaftaran', color: 'blue' },
  dokter: { label: 'Dokter', color: 'cyan' },
  perawat: { label: 'Perawat', color: 'green' },
  farmasi: { label: 'Farmasi', color: 'orange' },
  kasir: { label: 'Kasir', color: 'gold' },
  laboratorium: { label: 'Laboratorium', color: 'magenta' },
  radiologi: { label: 'Radiologi', color: 'geekblue' },
}

export const ROLE_OPTIONS = Object.entries(ROLES).map(([value, { label }]) => ({ value, label }))

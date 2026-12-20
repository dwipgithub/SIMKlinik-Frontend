// Batas wajar harus sama dengan backend/internal/visit/vitals.go.
export const VITALS = [
  { name: 'systolic', label: 'Sistolik', unit: 'mmHg', min: 40, max: 300 },
  { name: 'diastolic', label: 'Diastolik', unit: 'mmHg', min: 20, max: 200 },
  { name: 'heartRate', label: 'Nadi', unit: 'x/menit', min: 20, max: 300 },
  { name: 'respiratoryRate', label: 'Napas', unit: 'x/menit', min: 5, max: 120 },
  { name: 'temperature', label: 'Suhu', unit: '°C', min: 25, max: 45 },
  { name: 'oxygenSaturation', label: 'Saturasi oksigen', unit: '%', min: 30, max: 100 },
  { name: 'weight', label: 'Berat badan', unit: 'kg', min: 0.3, max: 400 },
  { name: 'height', label: 'Tinggi badan', unit: 'cm', min: 20, max: 260 },
]

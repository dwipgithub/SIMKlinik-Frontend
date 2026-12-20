import { createResource } from '../../api/resource'

// Sama dengan batas di server: tanpa kata kunci, data pasien tidak ditampilkan.
export const MIN_KEYWORD = 2

export const patients = createResource('patients')

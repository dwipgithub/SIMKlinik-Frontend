import { createResource } from '../../api/resource'

export const shifts = createResource('shifts')

// Shift terbuka milik pengguna: { shift, cashLeft }. `cashLeft` adalah sisa laci dari shift sebelumnya.
export const useCurrentShift = () => shifts.useDetail('current')

export const describeDifference = (difference) => {
  if (difference === 0) return 'Sesuai'
  return difference > 0 ? 'Lebih' : 'Kurang'
}

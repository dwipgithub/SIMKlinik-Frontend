import { createResource } from '../../api/resource'

export const orders = createResource('orders')

export const ORDER_STATUS = {
  ordered: { label: 'Menunggu hasil', color: 'gold' },
  completed: { label: 'Selesai', color: 'green' },
  cancelled: { label: 'Dibatalkan', color: 'default' },
}

export const KINDS = { laboratory: 'Laboratorium', radiology: 'Radiologi' }

export const FLAGS = {
  N: { label: 'Normal', color: 'green' },
  H: { label: 'Tinggi', color: 'red' },
  L: { label: 'Rendah', color: 'red' },
  A: { label: 'Abnormal', color: 'red' },
}

import { createResource } from '../../api/resource'

export const bills = createResource('bills')
export const invoices = createResource('invoices')

export const PAYMENT_METHODS = { tunai: 'Tunai', transfer: 'Transfer', qris: 'QRIS', bpjs: 'BPJS', asuransi: 'Asuransi' }

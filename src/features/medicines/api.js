import { createResource } from '../../api/resource'

export const medicines = createResource('medicines')

// Pilihan obat di resep.
export const medicineOption = ({ id, name, stock, unit }) => ({ value: id, label: `${name} (stok ${stock} ${unit})` })

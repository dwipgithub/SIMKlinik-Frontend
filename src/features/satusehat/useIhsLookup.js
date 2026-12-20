import { App } from 'antd'

// Mencari nomor IHS lewat NIK. Data tetap tersimpan walau pencarian gagal.
export function useIhsLookup(resource) {
  const { message } = App.useApp()
  const link = resource.useAction('ihs')
  const lookup = (id) =>
    link.mutate(id, {
      onSuccess: ({ ihsNumber, name }) => message.success(`Nomor IHS ditemukan: ${ihsNumber}${name && ` (${name})`}`),
      onError: (error) => message.warning(error.message, 6),
    })
  return { lookup, loadingId: link.isPending ? link.variables : null }
}

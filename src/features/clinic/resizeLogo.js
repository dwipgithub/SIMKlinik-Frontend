const MAX_WIDTH = 600
const MAX_HEIGHT = 300

// Mengecilkan gambar agar kop ringan dimuat. Hasilnya PNG, supaya latar transparan tetap terjaga.
export async function resizeLogo(file) {
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error('Gambar tidak bisa dibaca. Gunakan berkas PNG atau JPG.')
  const scale = Math.min(1, MAX_WIDTH / bitmap.width, MAX_HEIGHT / bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

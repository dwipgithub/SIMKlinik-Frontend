// Satu-satunya tempat yang memanggil fetch. Semua modul lain memakai `api`.

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

async function request(method, path, body) {
  const isForm = body instanceof FormData // berkas: browser menentukan Content-Type sendiri
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: body && !isForm ? JSON.stringify(body) : body,
    })
  } catch {
    throw new ApiError(0, 'Server tidak dapat dihubungi. Periksa koneksi Anda.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? 'Server sedang bermasalah. Silakan coba lagi.')
  }
  return data
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
  upload: (path, form) => request('POST', path, form),
}

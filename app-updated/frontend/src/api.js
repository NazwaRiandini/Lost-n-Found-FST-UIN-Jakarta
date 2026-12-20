// Semua pemanggilan ke backend ada di file ini
const KUNCI_TOKEN = 'lf_token'

export const ambilToken = () => localStorage.getItem(KUNCI_TOKEN)
export const simpanToken = t => (t ? localStorage.setItem(KUNCI_TOKEN, t) : localStorage.removeItem(KUNCI_TOKEN))

async function minta(url, { method = 'GET', body, form } = {}) {
  const headers = {}
  const token = location.pathname.startsWith('/admin') ? ambilToken() : null // halaman mahasiswa tidak pernah kirim token
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'
  let res
  try {
    res = await fetch(url, { method, headers, body: form ?? (body && JSON.stringify(body)) })
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.pesan || 'Terjadi kesalahan.')
    err.status = res.status
    throw err
  }
  return data
}

const qs = obj => {
  const p = new URLSearchParams()
  Object.entries(obj).forEach(([k, v]) => v && v !== 'all' && p.set(k, v))
  const s = p.toString()
  return s ? `?${s}` : ''
}

export default {
  masuk: (nim, kataSandi) => minta('/api/auth/masuk', { method: 'POST', body: { nim, kataSandi } }),
  saya: () => minta('/api/auth/saya'),
  kategori: () => minta('/api/kategori'),
  laporan: filter => minta('/api/laporan' + qs(filter)),
  buatLaporan: form => minta('/api/laporan', { method: 'POST', form }),
  verifikasi: (id, catatan) => minta(`/api/laporan/${id}/verifikasi`, { method: 'PATCH', body: { catatan } }),
  selesai: id => minta(`/api/laporan/${id}/selesai`, { method: 'PATCH' }),
  ringkasan: () => minta('/api/admin/ringkasan')
}

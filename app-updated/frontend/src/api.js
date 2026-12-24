const KUNCI_TOKEN = 'lf_token'
const RAILWAY_URL = 'https://lost-n-found-fst-uin-jakarta-production-8332e3e0.up.railway.app'

const mentahBase = (import.meta.env.VITE_API_URL || RAILWAY_URL).trim().replace(/\/+$/, '')
const API_BASE = mentahBase.endsWith('/api') ? mentahBase : `${mentahBase}/api`

export const ambilToken = () => localStorage.getItem(KUNCI_TOKEN)
export const simpanToken = t => (t ? localStorage.setItem(KUNCI_TOKEN, t) : localStorage.removeItem(KUNCI_TOKEN))

async function minta(path, { method = 'GET', body, form } = {}) {
  const headers = {}
  const token = location.pathname.startsWith('/admin') ? ambilToken() : null // halaman mahasiswa tidak pernah kirim token
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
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
  Object.entries(obj || {}).forEach(([k, v]) => v && v !== 'all' && p.set(k, v))
  const s = p.toString()
  return s ? `?${s}` : ''
}

export default {
  masuk: (nim, kataSandi) => minta('/auth/masuk', { method: 'POST', body: { nim, kataSandi } }),
  saya: () => minta('/auth/saya'),
  kategori: () => minta('/kategori'),
  laporan: filter => minta('/laporan' + qs(filter)),
  buatLaporan: form => minta('/laporan', { method: 'POST', form }),
  verifikasi: (id, catatan) => minta(`/laporan/${id}/verifikasi`, { method: 'PATCH', body: { catatan } }),
  selesai: id => minta(`/laporan/${id}/selesai`, { method: 'PATCH' }),
<<<<<<< HEAD
=======
  hapus: id => minta(`/laporan/${id}`, { method: 'DELETE' }),
>>>>>>> da48e6b (Update app-updated changes)
  ringkasan: () => minta('/admin/ringkasan')
}
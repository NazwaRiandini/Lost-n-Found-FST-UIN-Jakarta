export const formatTanggal = d => {
  try {
    return new Date(d + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return d
  }
}
export const waLink = no => 'https://wa.me/' + String(no).replace(/\D/g, '').replace(/^0/, '62')

// Label jenis laporan, dipakai di kartu, detail, dan dashboard admin
export const labelJenis = jenis => (jenis === 'hilang' ? 'Hilang' : 'Temuan')
export const kataKerjaJenis = jenis => (jenis === 'hilang' ? 'hilang' : 'ditemukan')

// Base URL backend untuk aset statis (/uploads/...) agar tidak mengarah ke domain Vercel
export const BACKEND_URL = 'https://lost-n-found-fst-uin-jakarta-production-8332e3e0.up.railway.app'

export const urlGambar = src => {
  if (!src) return ''
  if (/^https?:\/\//i.test(src)) return src
  const base = (import.meta.env.VITE_API_URL || BACKEND_URL)
    .trim()
    .replace(/\/api\/?$/i, '')
    .replace(/\/+$/, '')
  return `${base}${src.startsWith('/') ? src : `/${src}`}`
}
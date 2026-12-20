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

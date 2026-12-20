import { adaKategori } from '../repositories/kategoriRepository.js'

const jenisValid = ['hilang', 'ditemukan']
const polaTanggal = /^\d{4}-\d{2}-\d{2}$/
const polaNim = /^\d{8,15}$/
const polaNoWa = /^(\+62|0)8\d{7,12}$/
const panjangMaks = { namaPelapor: 100, namaBarang: 100, ciri: 500, lokasi: 150 }

const bersih = nilai => String(nilai ?? '').trim()
const kosong = nilai => !bersih(nilai)
const tanggalValid = tanggal => polaTanggal.test(tanggal) && !Number.isNaN(Date.parse(tanggal))
const noWaValid = noWa => polaNoWa.test(bersih(noWa).replace(/[\s-]/g, ''))
const adaYangTerlaluPanjang = data => Object.entries(panjangMaks).some(([kolom, maks]) => bersih(data[kolom]).length > maks)

// Mengembalikan pesan kesalahan pertama, atau null kalau semua data valid (FR-01, FR-02)
export const validasiLaporan = (data, file) => {
  const { jenis, namaPelapor, nimPelapor, namaBarang, ciri, lokasi, tanggal, noWa, idKategori } = data
  if (!jenisValid.includes(jenis)) return 'Jenis laporan tidak valid.'
  if ([namaPelapor, nimPelapor, namaBarang, ciri, lokasi, tanggal].some(kosong)) return 'Semua data wajib diisi.'
  if (!polaNim.test(bersih(nimPelapor))) return 'NIM harus berupa angka 8-15 digit.'
  if (adaYangTerlaluPanjang(data)) return 'Ada isian yang terlalu panjang.'
  if (!tanggalValid(tanggal)) return 'Format tanggal tidak valid.'
  if (!idKategori || !adaKategori(idKategori)) return 'Kategori tidak valid.'
  if (!noWaValid(noWa)) return 'Nomor WhatsApp tidak valid.'
  if (jenis === 'ditemukan' && !file) return 'Foto barang wajib diunggah.'
  return null
}

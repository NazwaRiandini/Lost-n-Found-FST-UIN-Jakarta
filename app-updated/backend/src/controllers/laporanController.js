import fs from 'node:fs'
import path from 'node:path'
import { config } from '../config.js'
import * as laporanRepo from '../repositories/laporanRepository.js'
import * as kategoriRepo from '../repositories/kategoriRepository.js'
import { validasiLaporan } from '../validators/laporanValidator.js'

const hapusFoto = file => file && fs.promises.unlink(file.path).catch(() => {})
// Data pribadi pelapor (nama, NIM, no. WA) hanya boleh dilihat admin
const untukPengguna = (laporan, pengguna) => {
  if (pengguna?.peran === 'admin') return laporan
  const { namaPelapor, nimPelapor, noWa, ...publik } = laporan
  return publik
}
const angka = nilai => (/^\d+$/.test(String(nilai ?? '')) ? Number(nilai) : null)

// Mengambil laporan dari parameter :id. Kalau tidak ada, langsung membalas 404 dan mengembalikan null
const ambilLaporan = (req, res) => {
  const laporan = laporanRepo.cariById(angka(req.params.id))
  if (!laporan) res.status(404).json({ pesan: 'Laporan tidak ditemukan.' })
  return laporan
}

export const daftarKategori = (req, res) => res.json(kategoriRepo.semuaKategori())

// UC-03 dan UC-04: kataKunci hanya mencari laporan berstatus aktif
export const daftarLaporan = (req, res) => {
  const { kataKunci, idKategori, jenis, status } = req.query
  const hasil = laporanRepo.cari({
    kataKunci: String(kataKunci ?? '').trim() || undefined,
    idKategori: angka(idKategori) ?? undefined,
    jenis: ['hilang', 'ditemukan'].includes(jenis) ? jenis : undefined,
    status: ['aktif', 'selesai'].includes(status) ? status : undefined
  })
  res.json(hasil.map(laporan => untukPengguna(laporan, req.pengguna)))
}

export const detailLaporan = (req, res) => {
  const laporan = ambilLaporan(req, res)
  if (laporan) res.json(untukPengguna(laporan, req.pengguna))
}

// UC-01 dan UC-02
export const buatLaporan = (req, res) => {
  const body = req.body ?? {}
  const data = { ...body, idKategori: angka(body.idKategori) }

  const pesan = validasiLaporan(data, req.file)
  if (pesan) {
    hapusFoto(req.file)
    return res.status(400).json({ pesan })
  }

  try {
    const laporan = laporanRepo.simpan({
      idKategori: data.idKategori,
      jenis: data.jenis,
      namaPelapor: data.namaPelapor.trim(),
      nimPelapor: data.nimPelapor.trim(),
      namaBarang: data.namaBarang.trim(),
      ciri: data.ciri.trim(),
      lokasi: data.lokasi.trim(),
      tanggal: data.tanggal,
      foto: req.file ? `/uploads/${path.basename(req.file.path)}` : null,
      noWa: data.noWa.trim()
    })
    res.status(201).json(untukPengguna(laporan, req.pengguna))
  } catch {
    hapusFoto(req.file)
    res.status(500).json({ pesan: 'Penyimpanan gagal, silakan coba lagi.' })
  }
}

// UC-05
export const verifikasi = (req, res) => {
  const laporan = ambilLaporan(req, res)
  if (!laporan) return
  const catatan = String(req.body?.catatan ?? '').trim()
  if (laporan.status !== 'aktif') return res.status(409).json({ pesan: 'Laporan sudah selesai.' })
  if (!catatan) return res.status(400).json({ pesan: 'Catatan verifikasi tidak boleh kosong.' })
  res.json(laporanRepo.simpanVerifikasi(laporan.idLaporan, req.pengguna.idPengguna, catatan))
}

// UC-06
export const selesai = (req, res) => {
  const laporan = ambilLaporan(req, res)
  if (!laporan) return
  if (laporan.status === 'selesai') return res.status(409).json({ pesan: 'Laporan sudah berstatus selesai.' })
  if (!laporan.idVerifikator) return res.status(409).json({ pesan: 'Verifikasi kepemilikan harus dilakukan lebih dulu.' })
  res.json(laporanRepo.ubahStatusSelesai(laporan.idLaporan))
}

// Hapus permanen (khusus admin): data di database dan file fotonya
export const hapus = (req, res) => {
  const laporan = ambilLaporan(req, res)
  if (!laporan) return
  laporanRepo.hapus(laporan.idLaporan)
  if (laporan.foto) hapusFoto({ path: path.join(config.uploadDir, path.basename(laporan.foto)) }) // basename: cegah path traversal
  res.json({ pesan: 'Laporan dihapus.' })
}

export const ringkasan = (req, res) => res.json(laporanRepo.ringkasan())

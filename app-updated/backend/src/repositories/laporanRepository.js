import db from '../db.js'

const dasar = `
SELECT l.idLaporan, l.idKategori, l.idVerifikator, l.jenis, l.namaPelapor, l.nimPelapor, l.namaBarang,
       l.ciri, l.lokasi, l.tanggal, l.foto, l.noWa, l.status, l.catatanVerifikasi, l.dibuatPada,
       k.namaKategori
FROM laporan l
JOIN kategori k ON k.idKategori = l.idKategori`

// Semua nilai dari pengguna dikirim lewat parameter (?), bukan digabung ke string SQL
export const cari = ({ kataKunci, idKategori, jenis, status }) => {
  const kondisi = []
  const param = []
  if (kataKunci) {
    kondisi.push("l.status = 'aktif' AND (l.namaBarang LIKE ? OR l.ciri LIKE ?)")
    param.push(`%${kataKunci}%`, `%${kataKunci}%`)
  } else if (status) {
    kondisi.push('l.status = ?')
    param.push(status)
  }
  if (idKategori) { kondisi.push('l.idKategori = ?'); param.push(idKategori) }
  if (jenis) { kondisi.push('l.jenis = ?'); param.push(jenis) }
  const where = kondisi.length ? ` WHERE ${kondisi.join(' AND ')}` : ''
  return db.prepare(`${dasar}${where} ORDER BY l.dibuatPada DESC, l.idLaporan DESC`).all(...param)
}

export const cariById = idLaporan =>
  db.prepare(`${dasar} WHERE l.idLaporan = ?`).get(idLaporan)

export const simpan = d => {
  const r = db.prepare(`INSERT INTO laporan
    (idKategori, jenis, namaPelapor, nimPelapor, namaBarang, ciri, lokasi, tanggal, foto, noWa, status, dibuatPada)
    VALUES (?,?,?,?,?,?,?,?,?,?, 'aktif', ?)`)
    .run(d.idKategori, d.jenis, d.namaPelapor, d.nimPelapor, d.namaBarang, d.ciri, d.lokasi, d.tanggal, d.foto ?? null, d.noWa ?? null, Date.now())
  return cariById(Number(r.lastInsertRowid))
}

export const simpanVerifikasi = (idLaporan, idVerifikator, catatan) => {
  db.prepare('UPDATE laporan SET idVerifikator = ?, catatanVerifikasi = ? WHERE idLaporan = ?')
    .run(idVerifikator, catatan, idLaporan)
  return cariById(idLaporan)
}

export const ubahStatusSelesai = idLaporan => {
  db.prepare("UPDATE laporan SET status = 'selesai' WHERE idLaporan = ?").run(idLaporan)
  return cariById(idLaporan)
}

export const hapus = idLaporan =>
  db.prepare('DELETE FROM laporan WHERE idLaporan = ?').run(idLaporan)

export const ringkasan = () => db.prepare(`SELECT
  COUNT(*) AS total,
  COALESCE(SUM(status = 'aktif'), 0) AS aktif,
  COALESCE(SUM(status = 'selesai'), 0) AS selesai,
  COALESCE(SUM(status = 'aktif' AND idVerifikator IS NULL), 0) AS belumDiverifikasi
  FROM laporan`).get()

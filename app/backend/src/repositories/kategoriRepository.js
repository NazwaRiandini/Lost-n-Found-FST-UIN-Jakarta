import db from '../db.js'

export const semuaKategori = () =>
  db.prepare('SELECT idKategori, namaKategori FROM kategori ORDER BY idKategori').all()

export const adaKategori = idKategori =>
  !!db.prepare('SELECT 1 FROM kategori WHERE idKategori = ?').get(idKategori)

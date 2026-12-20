import db from '../db.js'

export const cariByNim = nim =>
  db.prepare('SELECT * FROM pengguna WHERE nim = ?').get(nim)

export const cariById = idPengguna =>
  db.prepare('SELECT idPengguna, nim, nama, email, peran FROM pengguna WHERE idPengguna = ?').get(idPengguna)

export const simpan = ({ nim, nama, email, kataSandi, peran }) => {
  const r = db.prepare('INSERT INTO pengguna (nim, nama, email, kataSandi, peran) VALUES (?,?,?,?,?)')
    .run(nim, nama, email, kataSandi, peran)
  return cariById(Number(r.lastInsertRowid))
}

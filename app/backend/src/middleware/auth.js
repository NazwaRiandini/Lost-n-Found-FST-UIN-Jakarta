import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { cariById } from '../repositories/penggunaRepository.js'

export const buatToken = pengguna =>
  jwt.sign({ idPengguna: pengguna.idPengguna }, config.jwtSecret, { expiresIn: '7d' })

const ambilToken = req => {
  const header = req.headers.authorization || ''
  return header.startsWith('Bearer ') ? header.slice(7) : null
}

// Mengembalikan pengguna dari token, atau null kalau token tidak valid
const bacaPengguna = token => {
  try {
    const { idPengguna } = jwt.verify(token, config.jwtSecret)
    return cariById(idPengguna) ?? null
  } catch {
    return null
  }
}

// Halaman publik: kalau ada token admin yang valid, req.pengguna diisi (untuk melihat data lengkap)
export const loginOpsional = (req, res, next) => {
  const token = ambilToken(req)
  if (token) req.pengguna = bacaPengguna(token) ?? undefined
  next()
}

// Hanya untuk fitur admin: wajib login
export const wajibLogin = (req, res, next) => {
  const token = ambilToken(req)
  if (!token) return res.status(401).json({ pesan: 'Silakan login terlebih dahulu.' })
  const pengguna = bacaPengguna(token)
  if (!pengguna) return res.status(401).json({ pesan: 'Sesi tidak valid, silakan login ulang.' })
  req.pengguna = pengguna
  next()
}

// Pembatasan akses berdasarkan peran
export const wajibPeran = peran => (req, res, next) =>
  req.pengguna?.peran === peran ? next() : res.status(403).json({ pesan: 'Akses ditolak, kamu tidak berwenang.' })

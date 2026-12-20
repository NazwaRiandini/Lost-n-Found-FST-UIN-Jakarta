import bcrypt from 'bcryptjs'
import { config } from '../config.js'
import { buatToken } from '../middleware/auth.js'
import * as penggunaRepo from '../repositories/penggunaRepository.js'

const publik = ({ idPengguna, nim, nama, email, peran }) => ({ idPengguna, nim, nama, email, peran })

// Login hanya dipakai admin pengelola
export const masuk = (req, res) => {
  const { nim = '', kataSandi = '' } = req.body ?? {}
  const username = String(nim).trim()
  // Sementara: hanya 1 username admin (config.adminNim) yang boleh masuk. Pesan sama supaya username lain tidak bisa ditebak.
  const pengguna = username === config.adminNim ? penggunaRepo.cariByNim(username) : null
  if (!pengguna || pengguna.peran !== 'admin' || !bcrypt.compareSync(String(kataSandi), pengguna.kataSandi))
    return res.status(401).json({ pesan: 'Username atau kata sandi salah.' })
  res.json({ token: buatToken(pengguna), pengguna: publik(pengguna) })
}

export const saya = (req, res) => res.json({ pengguna: req.pengguna })

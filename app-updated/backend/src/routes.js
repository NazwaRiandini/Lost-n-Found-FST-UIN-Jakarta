import crypto from 'node:crypto'
import { Router } from 'express'
import multer from 'multer'
import { config } from './config.js'
import { loginOpsional, wajibLogin, wajibPeran } from './middleware/auth.js'
import { batasiLaju } from './middleware/batasLaju.js'
import * as auth from './controllers/authController.js'
import * as lap from './controllers/laporanController.js'

const ekstensi = { 'image/jpeg': '.jpg', 'image/png': '.png' }
const upload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + ekstensi[file.mimetype])
  }),
  limits: { fileSize: config.maxFotoBytes },
  fileFilter: (req, file, cb) =>
    ekstensi[file.mimetype] ? cb(null, true) : cb(new Error('FORMAT_FOTO'))
}).single('foto')

const unggahFoto = (req, res, next) =>
  upload(req, res, err => {
    if (!err) return next()
    const pesan = err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran foto maksimal 5 MB.'
      : err.message === 'FORMAT_FOTO' ? 'Format foto harus JPG atau PNG.' : 'Foto tidak valid.'
    res.status(400).json({ pesan })
  })

const batasLogin = batasiLaju({ maks: 10, jendelaMs: 10 * 60 * 1000, pesan: 'Terlalu banyak percobaan login, coba lagi nanti.' })
const batasLapor = batasiLaju({ maks: 20, jendelaMs: 10 * 60 * 1000, pesan: 'Terlalu banyak laporan dikirim, coba lagi beberapa menit lagi.' })

const r = Router()
// Publik: tanpa login
r.get('/kategori', lap.daftarKategori)
r.get('/laporan', loginOpsional, lap.daftarLaporan)
r.get('/laporan/:id', loginOpsional, lap.detailLaporan)
r.post('/laporan', batasLapor, unggahFoto, lap.buatLaporan)

// Admin: wajib login
r.post('/auth/masuk', batasLogin, auth.masuk)
r.get('/auth/saya', wajibLogin, auth.saya)
r.get('/admin/ringkasan', wajibLogin, wajibPeran('admin'), lap.ringkasan)
r.patch('/laporan/:id/verifikasi', wajibLogin, wajibPeran('admin'), lap.verifikasi)
r.patch('/laporan/:id/selesai', wajibLogin, wajibPeran('admin'), lap.selesai)
r.delete('/laporan/:id', wajibLogin, wajibPeran('admin'), lap.hapus)

export default r

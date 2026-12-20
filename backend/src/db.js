import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite' // SQLite bawaan Node.js, tanpa kompilasi
import bcrypt from 'bcryptjs'
import { config } from './config.js'

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true })
fs.mkdirSync(config.uploadDir, { recursive: true })

const db = new DatabaseSync(config.dbPath)
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;')

// Skema lama (laporan memakai idPengguna) diganti: pelapor sekarang cukup mengisi nama dan NIM di form
const kolomLaporan = db.prepare('PRAGMA table_info(laporan)').all().map(k => k.name)
if (kolomLaporan.includes('idPengguna')) {
  console.warn('Skema lama terdeteksi, tabel laporan dibuat ulang.')
  db.exec('DROP TABLE laporan')
}

// Skema mengikuti ERD di laporan: PENGGUNA (admin), KATEGORI, LAPORAN
db.exec(`
CREATE TABLE IF NOT EXISTS pengguna (
  idPengguna INTEGER PRIMARY KEY AUTOINCREMENT,
  nim        TEXT NOT NULL UNIQUE,
  nama       TEXT NOT NULL,
  email      TEXT NOT NULL,
  kataSandi  TEXT NOT NULL,
  peran      TEXT NOT NULL CHECK (peran IN ('mahasiswa','admin'))
);
CREATE TABLE IF NOT EXISTS kategori (
  idKategori   INTEGER PRIMARY KEY AUTOINCREMENT,
  namaKategori TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS laporan (
  idLaporan         INTEGER PRIMARY KEY AUTOINCREMENT,
  idKategori        INTEGER NOT NULL REFERENCES kategori(idKategori),
  idVerifikator     INTEGER REFERENCES pengguna(idPengguna),
  jenis             TEXT NOT NULL CHECK (jenis IN ('hilang','ditemukan')),
  namaPelapor       TEXT NOT NULL,
  nimPelapor        TEXT NOT NULL,
  namaBarang        TEXT NOT NULL,
  ciri              TEXT NOT NULL,
  lokasi            TEXT NOT NULL,
  tanggal           TEXT NOT NULL,
  foto              TEXT,
  noWa              TEXT,
  status            TEXT NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','selesai')),
  catatanVerifikasi TEXT,
  dibuatPada        INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idxLaporanStatus ON laporan(status);
`)

const daftarKategori = [
  'Elektronik & Gadget', 'Flashdisk & Aksesoris IT', 'Alat Musik & Kreatif',
  'Kartu & Identitas (KTM/KTP)', 'Dompet & Keuangan', 'Kunci & Aksesoris Motor',
  'Tumbler & Botol', 'Tas & Perlengkapan', 'Alat Tulis & Buku',
  'Pakaian & Aksesoris', 'Lainnya'
]
if (db.prepare('SELECT COUNT(*) AS n FROM kategori').get().n === 0) {
  const ins = db.prepare('INSERT INTO kategori (namaKategori) VALUES (?)')
  daftarKategori.forEach(k => ins.run(k))
}
if (!db.prepare("SELECT 1 FROM pengguna WHERE peran = 'admin'").get()) {
  db.prepare('INSERT INTO pengguna (nim, nama, email, kataSandi, peran) VALUES (?,?,?,?,?)')
    .run(config.adminNim, 'Admin Pengelola', 'admin@fst.uinjkt.ac.id', bcrypt.hashSync(config.adminPassword, 10), 'admin')
}

export default db

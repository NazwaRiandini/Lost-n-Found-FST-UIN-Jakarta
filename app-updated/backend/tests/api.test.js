// Jalankan: npm test  (memakai database sementara, tidak menyentuh data asli)
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-'))
process.env.DB_PATH = path.join(tmp, 'test.db')
process.env.UPLOAD_DIR = path.join(tmp, 'uploads')

const { app } = await import('../src/server.js')
let server, base, tokenAdmin, idLaporan

const api = async (url, { method = 'GET', token, body, form } = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && { 'Content-Type': 'application/json' }) },
    body: form ?? (body && JSON.stringify(body))
  })
  return { status: res.status, data: await res.json() }
}
const formLaporan = (o = {}) => {
  const f = new FormData()
  Object.entries({
    jenis: 'ditemukan', namaPelapor: 'Awa', nimPelapor: '1251420040', namaBarang: 'Tumbler',
    idKategori: 7, ciri: 'Biru', lokasi: 'Lobby', tanggal: '2026-10-28', noWa: '08123456789', ...o
  }).forEach(([k, v]) => f.append(k, v))
  return f
}
const foto = (tipe = 'image/png') => new Blob([Buffer.from('fakeimage')], { type: tipe })
const kirim = form => api('/api/laporan', { method: 'POST', form })

before(async () => {
  await new Promise(ok => { server = app.listen(0, ok) })
  base = `http://localhost:${server.address().port}`
})
after(() => { server.close(); fs.rmSync(tmp, { recursive: true, force: true }) })

test('normal: dashboard dan kategori bisa dibuka tanpa login', async () => {
  const k = await api('/api/kategori')
  const l = await api('/api/laporan')
  assert.equal(k.status, 200)
  assert.equal(k.data.length, 11)
  assert.equal(l.status, 200)
  assert.deepEqual(l.data, [])
})

test('normal: lapor barang temuan tanpa login, cukup isi nama dan NIM (UC-01)', async () => {
  const f = formLaporan(); f.append('foto', foto(), 'a.png')
  const r = await kirim(f)
  assert.equal(r.status, 201)
  assert.equal(r.data.status, 'aktif')
  assert.equal(r.data.namaPelapor, undefined) // data pribadi pelapor tidak ikut ke respons publik
  assert.equal(r.data.nimPelapor, undefined)
  assert.equal(r.data.noWa, undefined)
  idLaporan = r.data.idLaporan
})

test('invalid: nama atau NIM kosong, NIM bukan angka, isian terlalu panjang', async () => {
  assert.equal((await kirim(formLaporan({ namaPelapor: '' }))).status, 400)
  assert.equal((await kirim(formLaporan({ nimPelapor: '' }))).status, 400)
  assert.equal((await kirim(formLaporan({ nimPelapor: 'abc123' }))).status, 400)
  assert.equal((await kirim(formLaporan({ ciri: 'x'.repeat(501) }))).status, 400)
  assert.equal((await kirim(formLaporan({ noWa: '' }))).status, 400)        // nomor WhatsApp wajib, juga untuk barang temuan
  assert.equal((await kirim(formLaporan({ noWa: '12345' }))).status, 400)
})

test('invalid: data kosong, tanpa foto, format foto salah', async () => {
  assert.equal((await kirim(formLaporan({ lokasi: '' }))).status, 400)
  assert.equal((await kirim(formLaporan())).status, 400)
  const f = formLaporan(); f.append('foto', foto('application/pdf'), 'a.pdf')
  assert.equal((await kirim(f)).status, 400)
})

test('edge: foto lebih dari 5 MB ditolak', async () => {
  const f = formLaporan(); f.append('foto', new Blob([Buffer.alloc(5 * 1024 * 1024 + 10)], { type: 'image/png' }), 'big.png')
  assert.equal((await kirim(f)).status, 400)
})

test('normal dan invalid: lapor barang hilang (UC-02)', async () => {
  assert.equal((await kirim(formLaporan({ jenis: 'hilang' }))).status, 201)
  assert.equal((await kirim(formLaporan({ jenis: 'hilang', noWa: '123' }))).status, 400)
})

test('edge: karakter khusus dan SQL injection pada isian nama tersimpan sebagai teks biasa', async () => {
  const nama = "Robert'); DROP TABLE laporan;--"
  const f = formLaporan({ namaPelapor: nama }); f.append('foto', foto(), 'a.png')
  const r = await kirim(f)
  assert.equal(r.status, 201)
  const login = await api('/api/auth/masuk', { method: 'POST', body: { nim: 'admin', kataSandi: 'admin123' } })
  const detail = await api(`/api/laporan/${r.data.idLaporan}`, { token: login.data.token })
  assert.equal(detail.data.namaPelapor, nama) // tersimpan apa adanya sebagai teks (dilihat sebagai admin)
  assert.equal((await api('/api/laporan')).status, 200) // tabel masih ada
})

test('pencarian hanya menampilkan laporan aktif, SQL injection pada kata kunci tidak berhasil (UC-03)', async () => {
  const r = await api('/api/laporan?kataKunci=tumbler')
  assert.ok(r.data.length >= 1 && r.data.every(x => x.status === 'aktif'))
  const c = await api('/api/laporan?kataKunci=' + encodeURIComponent("'; DROP TABLE laporan; --"))
  assert.equal(c.status, 200)
  assert.deepEqual(c.data, [])
})

test('login admin: benar berhasil, salah dan SQL injection ditolak', async () => {
  const salah = await api('/api/auth/masuk', { method: 'POST', body: { nim: 'admin', kataSandi: 'salah' } })
  const injeksi = await api('/api/auth/masuk', { method: 'POST', body: { nim: "' OR '1'='1", kataSandi: "' OR '1'='1" } })
  assert.equal(salah.status, 401)
  assert.equal(injeksi.status, 401)
  const bukanAdmin = await api('/api/auth/masuk', { method: 'POST', body: { nim: 'budi', kataSandi: 'admin123' } })
  assert.equal(bukanAdmin.status, 401) // username selain admin ditolak
  const benar = await api('/api/auth/masuk', { method: 'POST', body: { nim: 'admin', kataSandi: 'admin123' } })
  assert.equal(benar.status, 200)
  tokenAdmin = benar.data.token
})

test('nama, NIM, dan nomor WhatsApp pelapor hanya terlihat oleh admin', async () => {
  const publik = await api(`/api/laporan/${idLaporan}`)
  const admin = await api(`/api/laporan/${idLaporan}`, { token: tokenAdmin })
  assert.equal(publik.data.nimPelapor, undefined)
  assert.equal(publik.data.namaPelapor, undefined)
  assert.equal(publik.data.noWa, undefined)
  assert.equal(admin.data.nimPelapor, '1251420040')
  assert.equal(admin.data.namaPelapor, 'Awa')
  assert.equal(admin.data.noWa, '08123456789')
  assert.ok((await api('/api/laporan')).data.every(x => x.nimPelapor === undefined && x.noWa === undefined))
})

test('tanpa login tidak bisa verifikasi; admin harus verifikasi dulu baru selesai (UC-05, UC-06)', async () => {
  assert.equal((await api(`/api/laporan/${idLaporan}/verifikasi`, { method: 'PATCH', body: { catatan: 'x' } })).status, 401)
  assert.equal((await api('/api/admin/ringkasan')).status, 401)
  assert.equal((await api(`/api/laporan/${idLaporan}/selesai`, { method: 'PATCH', token: tokenAdmin })).status, 409)
  assert.equal((await api(`/api/laporan/${idLaporan}/verifikasi`, { method: 'PATCH', token: tokenAdmin, body: { catatan: '' } })).status, 400)
  assert.equal((await api(`/api/laporan/${idLaporan}/verifikasi`, { method: 'PATCH', token: tokenAdmin, body: { catatan: 'KTM cocok' } })).status, 200)
  const s = await api(`/api/laporan/${idLaporan}/selesai`, { method: 'PATCH', token: tokenAdmin })
  assert.equal(s.data.status, 'selesai')
  assert.equal((await api(`/api/laporan/${idLaporan}/selesai`, { method: 'PATCH', token: tokenAdmin })).status, 409)
  const cari = await api('/api/laporan?kataKunci=tumbler')
  assert.ok(cari.data.every(x => x.idLaporan !== idLaporan)) // sudah selesai, tidak muncul di pencarian
})

test('hapus laporan: hanya admin, data dan foto ikut terhapus', async () => {
  const f = formLaporan({ namaBarang: 'Laporan iseng' })
  f.append('foto', foto(), 'a.png')
  const buat = await kirim(f)
  assert.equal(buat.status, 201)
  const id = buat.data.idLaporan
  const berkas = path.join(tmp, 'uploads', path.basename(buat.data.foto))
  assert.ok(fs.existsSync(berkas))
  assert.equal((await api(`/api/laporan/${id}`, { method: 'DELETE' })).status, 401) // tanpa login ditolak
  assert.equal((await api(`/api/laporan/${id}`, { method: 'DELETE', token: tokenAdmin })).status, 200)
  assert.equal((await api(`/api/laporan/${id}`)).status, 404)
  assert.ok(!fs.existsSync(berkas))
  assert.equal((await api(`/api/laporan/${id}`, { method: 'DELETE', token: tokenAdmin })).status, 404) // sudah tidak ada
})

test('edge: pengiriman laporan yang terlalu sering dibatasi (429)', async () => {
  let kode = 0
  for (let i = 0; i < 40 && kode !== 429; i++) kode = (await kirim(formLaporan({ lokasi: '' }))).status
  assert.equal(kode, 429)
})

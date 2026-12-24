# Lost & Found FST UIN Jakarta

Website Lost & Found untuk UTS Rekayasa Perangkat Lunak (Kelompok 5).
Stack: **React (Vite)** + **Express** + **SQLite** (SQLite bawaan Node.js: database berupa file, tanpa instalasi server dan tanpa Visual Studio).

## Struktur
```
lost-found-fst/
├── package.json            script gabungan (install:all, dev, test)
├── backend/                server + database
│   ├── src/
│   │   ├── server.js       titik masuk Express
│   │   ├── routes.js       daftar endpoint + upload foto
│   │   ├── config.js       pengaturan (.env)
│   │   ├── db.js           skema SQLite (pengguna, kategori, laporan) + data awal
│   │   ├── middleware/auth.js         login (JWT) dan pembatasan peran (FR-07)
│   │   ├── controllers/               alur tiap use case (menerima request, memanggil validator dan repository)
│   │   ├── validators/                aturan validasi input (laporan, pendaftaran)
│   │   └── repositories/              semua query SQL (parameterized)
│   └── tests/api.test.js   pengujian normal, invalid, edge, SQL injection
└── frontend/               tampilan React
    ├── vite.config.js      proxy /api dan /uploads ke backend
    └── src/
        ├── App.jsx, api.js, utils.js, styles.css
        └── components/     Header, ItemList, ItemCard, ReportForm, DetailDialog, AdminApp (dashboard admin), StatusDialog, ...
```

## Cara menjalankan (VS Code)
Butuh **Node.js 22.13 atau lebih baru** (cek dengan `node -v`) (https://nodejs.org).

1. Ekstrak zip, lalu **File → Open Folder** ke `lost-found-fst`.
2. Buka terminal (`Ctrl + ~`), jalankan sekali:
   ```
   npm run install:all
   ```
3. Jalankan backend dan frontend sekaligus:
   ```
   npm run dev
   ```
4. Buka **http://localhost:5173** di browser.

Kalau mau jalan terpisah (dua terminal): `cd backend && npm run dev` dan `cd frontend && npm run dev`.

## Cara pakai
- **Pelapor tidak perlu login.** Web langsung terbuka ke dashboard. Untuk melapor, buka tab *Lapor Barang Temuan* atau *Lapor Barang Hilang*, lalu isi form (wajib mengisi **nama**, **NIM**, dan **nomor WhatsApp**).
- **Admin** buka halaman khusus **http://localhost:5173/admin** (tidak ada tombol login admin di halaman mahasiswa): username `admin`, kata sandi `admin123` (dibuat otomatis). Untuk sementara hanya username `admin` yang bisa masuk. Di dashboard, admin memantau semua laporan (dengan NIM) dan mengubah status dengan **klik label LOST** pada kartu barang, lalu konfirmasi di popup *"Ubah status jadi FOUND?"*. Kalau laporan belum diverifikasi, catatan serah terima (opsional) otomatis dicatat sebagai verifikasi di langkah yang sama. Tombol **Hapus** di kartu barang menghapus laporan beserta fotonya secara permanen (ada popup konfirmasi).
- Ganti akun admin lewat `backend/.env` (salin dari `.env.example`): `ADMIN_NIM` (dipakai sebagai username), `ADMIN_PASSWORD`, `JWT_SECRET`.
- Nama, NIM, dan nomor WhatsApp pelapor hanya terlihat oleh admin (di dashboard `/admin`). Pengunjung biasa hanya melihat data barangnya.

## Database
File SQLite otomatis dibuat di `backend/data/lostfound.db`, foto di `backend/uploads/`. Hapus keduanya untuk mengosongkan data. Skema mengikuti ERD laporan:
- `pengguna(idPengguna, nim, nama, email, kataSandi, peran)`: hanya untuk admin, kata sandi di-hash (bcrypt)
- `kategori(idKategori, namaKategori)`
- `laporan(idLaporan, idKategori, idVerifikator, jenis, namaPelapor, nimPelapor, namaBarang, ciri, lokasi, tanggal, foto, noWa, status, catatanVerifikasi, dibuatPada)`

Kalau kamu pernah menjalankan versi lama (dengan login mahasiswa), tabel `laporan` lama otomatis dibuat ulang saat backend start.

## Endpoint
| Method | URL | Akses | Use case |
|---|---|---|---|
| GET | /api/kategori | publik | |
| GET | /api/laporan?kataKunci=&idKategori=&jenis=&status= | publik | UC-03, UC-04 |
| GET | /api/laporan/:id | publik | UC-04 |
| POST | /api/laporan (multipart, foto JPG/PNG maks 5 MB, wajib namaPelapor, nimPelapor, dan noWa) | publik, maks 20 per 10 menit per IP | UC-01, UC-02 |
| POST | /api/auth/masuk | admin (maks 10 percobaan per 10 menit per IP) | login admin |
| GET | /api/auth/saya | admin | sesi |
| GET | /api/admin/ringkasan | admin | dashboard |
| PATCH | /api/laporan/:id/verifikasi | admin | UC-05 |
| PATCH | /api/laporan/:id/selesai | admin | UC-06 (wajib sudah diverifikasi) |
| DELETE | /api/laporan/:id | admin | Hapus laporan permanen (data dan foto) |

## Pengujian
```
npm test
```
Memakai database sementara (data asli aman). 12 tes mencakup: dashboard tanpa login, laporan dengan nama dan NIM, input tidak valid, foto salah format atau terlalu besar, karakter khusus dan SQL injection (isian form, pencarian, login), NIM tersembunyi dari publik, pembatasan admin, urutan verifikasi lalu selesai, dan pembatasan jumlah kiriman.

## Catatan pengembangan
- Penamaan memakai camelCase, query SQL selalu pakai parameter (`?`), tidak digabung dari input pengguna.
- Controller mengatur alur, validator memeriksa input, Repository menangani akses database (sesuai sequence diagram laporan).
- Untuk deploy: isi `JWT_SECRET` yang kuat, ganti kata sandi admin, dan jalankan `npm run build --prefix frontend` lalu sajikan folder `frontend/dist`.

---

# Dokumentasi Tugas Praktik RPL: Software Construction & Good Coding Practices

Kelompok 5 · Program Studi Teknik Informatika · FST UIN Syarif Hidayatullah Jakarta

## 1. Fitur yang dikerjakan dan keterkaitan dengan rancangan UTS

| Yang dikerjakan | FR | Use Case | Rancangan terkait |
|---|---|---|---|
| **Simpan laporan barang temuan** (utama) | FR-01 | UC-01 | Activity Diagram 3.1.1, Sequence Diagram 3.2.1 dan 3.2.2 (A3), ERD entitas LAPORAN |
| Simpan laporan barang hilang | FR-02 | UC-02 | Activity Diagram 3.1.2, Sequence Diagram 3.2.3 |
| Pembatasan akses berdasarkan peran (login hanya untuk admin) | FR-07 | UC-05, UC-06 | entitas PENGGUNA (atribut peran) |

**Input, proses, output (FR-01)**
- **Input:** namaPelapor, nimPelapor, noWa (nomor WhatsApp), namaBarang, kategori, ciri, lokasi, tanggal, foto (JPG/PNG, maks 5 MB).
- **Proses:** validasi input dan foto → simpan laporan dengan status awal `aktif` (LOST) dan idVerifikator kosong.
- **Output:** laporan tersimpan beserta statusnya, atau pesan kesalahan tanpa ada data yang tersimpan (alternative flow A1 dan A3).

**Penyesuaian dari rancangan UTS**
- Pelapor tidak perlu login. Precondition "Mahasiswa sudah login" dan keputusan "Sudah login?" untuk UC-01 sampai UC-04 dihapus. Sebagai gantinya, form wajib berisi **nama, NIM, dan nomor WhatsApp**.
- Pada ERD, nama dan NIM pelapor disimpan langsung di LAPORAN (`namaPelapor`, `nimPelapor`), bukan lewat relasi ke PENGGUNA. PENGGUNA hanya berisi admin yang memverifikasi (`idVerifikator`).
- Login tetap ada untuk admin (UC-05 dan UC-06). Karena pelaporan terbuka, ditambahkan pembatas jumlah kiriman, dan NIM hanya terlihat oleh admin.

**Alur kode (sesuai Sequence Diagram: Antarmuka → Controller → Repository)**

| Peran di diagram | File |
|---|---|
| Antarmuka | `frontend/src/components/ReportForm.jsx` |
| Controller (alur) | `backend/src/controllers/laporanController.js` (`buatLaporan`) |
| Validasi input | `backend/src/validators/laporanValidator.js` (`validasiLaporan`) |
| Repository | `backend/src/repositories/laporanRepository.js` (`simpan`) |

**Penerapan prinsip konstruksi**

| Prinsip | Penerapan |
|---|---|
| Meaningful naming (camelCase) | `validasiLaporan`, `ambilLaporan`, `untukPengguna`, `labelJenis`, `namaPelapor`, dst. |
| Modularity | dipisah menjadi routes, middleware, controllers, validators, repositories (backend) dan components (frontend) |
| Single Responsibility | controller mengatur alur, validator hanya memvalidasi, repository hanya mengakses database |
| DRY | helper `ambilLaporan`, `kosong`, `labelJenis`, `kataKerjaJenis` |
| Input validation | `laporanValidator.js` (nama, NIM, nomor WhatsApp, panjang isian, tanggal, kategori, foto) |
| Error handling | status 400, 401, 403, 404, 409, 429, 500 dengan pesan jelas, foto dihapus bila validasi gagal |
| Code readability | format konsisten, komentar singkat di fungsi penting |

## 2. Hasil code review dan refactoring (before dan after)

### Temuan 1: Validasi bercampur dengan alur di controller (melanggar Single Responsibility)
- **Bagian kode:** `buatLaporan` di `laporanController.js`
- **Masalah:** satu fungsi mengurus validasi, penyimpanan, dan respons sekaligus. Deretan `if` panjang dan fungsi `salah()` dibuat di dalam fungsi, jadi sulit dibaca dan aturan validasi tidak bisa dipakai ulang.
- **Perbaikan:** aturan validasi dipindah ke `validators/laporanValidator.js` (`validasiLaporan`) yang mengembalikan pesan kesalahan atau `null`.

Before:
```js
export const buatLaporan = (req, res) => {
  const { jenis, namaBarang = '', ciri = '', lokasi = '', tanggal = '', noWa = '' } = req.body ?? {}
  const idKategori = angka(req.body?.idKategori)
  const salah = pesan => { hapusFoto(req.file); return res.status(400).json({ pesan }) }

  if (!['hilang', 'ditemukan'].includes(jenis)) return salah('Jenis laporan tidak valid.')
  if (![namaBarang, ciri, lokasi, tanggal].every(v => String(v).trim())) return salah('Semua data wajib diisi.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || Number.isNaN(Date.parse(tanggal))) return salah('Format tanggal tidak valid.')
  // ... pengecekan lain, lalu simpan ke database
```
After:
```js
export const buatLaporan = (req, res) => {
  const body = req.body ?? {}
  const data = { ...body, idKategori: angka(body.idKategori) }

  const pesan = validasiLaporan(data, req.file)   // validasi dipisah
  if (pesan) {
    hapusFoto(req.file)
    return res.status(400).json({ pesan })
  }
  // ... simpan ke database
```

### Temuan 2: Kode pengambilan laporan dan respons 404 berulang (melanggar DRY)
- **Bagian kode:** `detailLaporan`, `verifikasi`, `selesai` di `laporanController.js`
- **Masalah:** tiga fungsi mengulang tiga baris yang sama: ubah id jadi angka, cari laporan, balas 404 kalau tidak ada. Kalau pesan 404 diubah, harus mengubah tiga tempat.
- **Perbaikan:** dibuat helper `ambilLaporan(req, res)`.

Before:
```js
const idLaporan = angka(req.params.id)
const laporan = laporanRepo.cariById(idLaporan)
if (!laporan) return res.status(404).json({ pesan: 'Laporan tidak ditemukan.' })
// (blok yang sama muncul di detailLaporan, verifikasi, dan selesai)
```
After:
```js
const ambilLaporan = (req, res) => {
  const laporan = laporanRepo.cariById(angka(req.params.id))
  if (!laporan) res.status(404).json({ pesan: 'Laporan tidak ditemukan.' })
  return laporan
}

// pemakaian
const laporan = ambilLaporan(req, res)
if (!laporan) return
```

### Temuan 3: Penentuan label jenis laporan diulang di banyak komponen (melanggar DRY)
- **Bagian kode:** `ItemCard.jsx`, `DetailDialog.jsx`, `AdminDashboard.jsx`, `ReportForm.jsx` di frontend
- **Masalah:** kondisi `jenis === 'hilang' ? 'Hilang' : 'Temuan'` dan `hilang ? 'hilang' : 'ditemukan'` ditulis berulang di empat file. Kalau istilah diubah, semua tempat harus diubah satu-satu.
- **Perbaikan:** dibuat dua fungsi kecil di `utils.js`, yaitu `labelJenis` dan `kataKerjaJenis`, lalu dipakai di semua komponen.

Before:
```jsx
// ItemCard.jsx
const hilang = item.jenis === 'hilang'
<span className="tg">{hilang ? 'Hilang' : 'Temuan'}</span>
<span>Lokasi {hilang ? 'hilang' : 'ditemukan'}: {item.lokasi}</span>
<span>Tanggal {hilang ? 'hilang' : 'ditemukan'}: {formatTanggal(item.tanggal)}</span>
// DetailDialog.jsx dan AdminDashboard.jsx: {item.jenis === 'hilang' ? 'Hilang' : 'Temuan'}
```
After:
```js
// utils.js
export const labelJenis = jenis => (jenis === 'hilang' ? 'Hilang' : 'Temuan')
export const kataKerjaJenis = jenis => (jenis === 'hilang' ? 'hilang' : 'ditemukan')
```
```jsx
// ItemCard.jsx dan komponen lain
<span className="tg">{labelJenis(item.jenis)}</span>
<span>Lokasi {kataKerjaJenis(item.jenis)}: {item.lokasi}</span>
```

**Bukti refactoring tidak mengubah perilaku:** seluruh pengujian otomatis (12 tes) lulus (`npm test`) dan build frontend berhasil.

## 3. Hasil pengujian

Pengujian otomatis ada di `backend/tests/api.test.js` (jalankan `npm test`).

| No | FR | Jenis | Langkah | Hasil yang diharapkan | Sesuai |
|---|---|---|---|---|---|
| 1 | FR-04 | Normal | Buka daftar laporan dan kategori tanpa login | Tampil (200), tidak diminta login | ☑ |
| 2 | FR-01 | Normal | Kirim laporan temuan tanpa login: nama, NIM, nomor WhatsApp, data lengkap, foto PNG | Tersimpan (201), status aktif | ☑ |
| 3 | FR-01 | Invalid | Kirim laporan dengan nama kosong | Ditolak (400) | ☑ |
| 4 | FR-01 | Invalid | Kirim laporan dengan NIM kosong atau berisi huruf (`abc123`) | Ditolak (400) | ☑ |
| 5 | FR-01 | Invalid | Kirim laporan temuan dengan nomor WhatsApp kosong atau `12345` | Ditolak (400) | ☑ |
| 6 | FR-01 | Invalid | Kirim laporan dengan lokasi kosong | Ditolak (400), tidak ada data tersimpan | ☑ |
| 7 | FR-01 | Invalid | Kirim laporan temuan tanpa foto | Ditolak (400) | ☑ |
| 8 | FR-01 | Invalid | Upload foto berformat PDF | Ditolak (400) | ☑ |
| 9 | FR-01 | Edge | Upload foto lebih dari 5 MB | Ditolak (400) | ☑ |
| 10 | FR-01 | Edge | Isi ciri-ciri lebih dari 500 karakter | Ditolak (400) | ☑ |
| 11 | FR-01 | Edge | Isi nama dengan `Robert'); DROP TABLE laporan;--` (SQL injection) | Tersimpan sebagai teks biasa, tabel tetap aman | ☑ |
| 12 | FR-02 | Normal | Kirim laporan hilang dengan nomor WhatsApp valid | Tersimpan (201) | ☑ |
| 13 | FR-02 | Invalid | Kirim laporan hilang dengan nomor WhatsApp `123` | Ditolak (400) | ☑ |
| 14 | FR-03 | Normal | Cari kata kunci `tumbler` | Hanya laporan berstatus aktif yang muncul | ☑ |
| 15 | FR-03 | Edge | Cari kata kunci `'; DROP TABLE laporan; --` | Tidak error, hasil kosong, tabel tetap ada | ☑ |
| 16 | FR-07 | Normal | Admin login dengan username dan kata sandi benar | Login berhasil | ☑ |
| 17 | FR-07 | Invalid | Login dengan kata sandi salah, atau dengan `' OR '1'='1` | Ditolak (401) | ☑ |
| 18 | FR-04 | Normal | Lihat detail laporan sebagai pengunjung dan sebagai admin | NIM pelapor hanya terlihat oleh admin | ☑ |
| 19 | FR-05 | Invalid | Verifikasi laporan tanpa login | Ditolak (401) | ☑ |
| 20 | FR-06 | Invalid | Admin mengubah status selesai sebelum diverifikasi | Ditolak (409) | ☑ |
| 21 | FR-05, FR-06 | Normal | Admin verifikasi lalu ubah status selesai | Status menjadi selesai (FOUND), tidak muncul di pencarian | ☑ |
| 22 | FR-01 | Edge | Kirim laporan lebih dari 20 kali dalam 10 menit | Dibatasi (429) | ☑ |

## 4. Kontribusi anggota

| Nama | NIM | Kontribusi |
|---|---|---|
| Agitsna Nurazkia Kamilah | 1251420040 | |
| Nazwa Azzahra Riandini | 1251420100 | |
| Muhammad Alfih Hamid | 1251420084 | |
| Muhammad Dzaky Rahullah Al-Ghazi Abdullah | 1251420117 | |

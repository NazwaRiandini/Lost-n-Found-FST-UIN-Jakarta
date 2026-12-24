# Lost & Found FST UIN Jakarta

Aplikasi web pelaporan barang hilang dan temuan untuk lingkungan Fakultas Sains dan Teknologi (FST) UIN Syarif Hidayatullah Jakarta. Mahasiswa dapat melaporkan barang hilang/temuan beserta foto, sementara pengelola dapat memverifikasi dan memperbarui status laporan melalui dashboard admin.

## Live Demo

- **Frontend (Mahasiswa):** https://lost-n-found-fst-uin-jakartaaa.vercel.app
- **Dashboard Admin:** https://lost-n-found-fst-uin-jakartaaa.vercel.app/admin
- **Backend API:** https://lost-n-found-fst-uin-jakarta-production-8332e3e0.up.railway.app

## Fitur Utama

- **Daftar & Pencarian Barang** — Filter berdasarkan status (`LOST` / `FOUND`), jenis laporan (Barang Hilang / Barang Temuan), kategori, dan kata kunci.
- **Form Pelaporan Wajib Foto** — Seluruh field (termasuk unggahan foto) wajib diisi baik untuk laporan barang hilang maupun barang temuan.
- **Dashboard Admin (`/admin`)** — Autentikasi berbasis JWT untuk mengubah status laporan (`LOST` → `FOUND`) dan mengelola data masuk.
- **Tema Terang & Gelap** — Toggle dark/light mode untuk kenyamanan tampilan.
- **Penyimpanan Persisten** — Menggunakan SQLite dan folder unggahan foto yang dapat diarahkan ke volume persisten di server.

## Tech Stack

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express, SQLite, Multer, JWT, bcrypt
- **Deployment:** Vercel (Frontend) & Railway (Backend)

## Struktur Folder

```text
app-updated/
├── backend/
│   ├── src/
│   │   ├── config.js       # Konfigurasi environment & path database/uploads
│   │   ├── db.js           # Inisialisasi skema & seed kategori/admin
│   │   ├── routes.js       # Definisi endpoint API
│   │   └── server.js       # Entry point Express
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── AdminApp.jsx    # Dashboard admin (/admin)
    │   ├── App.jsx         # Halaman publik mahasiswa
    │   ├── api.js          # Integrasi HTTP ke backend
    │   └── styles.css
    ├── vercel.json         # SPA rewrite agar rute /admin tidak 404
    └── package.json

    staging test

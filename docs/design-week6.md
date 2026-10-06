# Design Week 6 — Fitur Flagship: Upload Barang Ditemukan

**Kelompok 5** | Web Lost & Found FST UIN Jakarta

**Fitur Flagship:** Upload Barang Ditemukan, agar pemilik yang kehilangan bisa mengetahui informasi barangnya.

**Kenapa flagship:** Ini inti seluruh sistem. Tanpa laporan dari penemu, tidak ada data yang bisa dicari pemilik, sehingga fitur lain (pencarian, detail, status) bergantung padanya.

---

## 1. Kebutuhan Terpilih dan Asumsi

**Kebutuhan terpilih**
- K1. Penemu dapat mengunggah laporan barang (nama, deskripsi, lokasi & tanggal ditemukan, foto).
- K2. Barang yang berhasil diunggah langsung tampil di halaman pencarian.
- K3. Pemilik dapat melihat info dan status barang lewat pencarian.

**Asumsi**
- A1. Pengguna login sebelum mengunggah.
- A2. Barang fisik dititipkan ke Satpam FST.
- A3. Foto maksimal 2 MB, format JPG/PNG.
- A4. Status: `LOST` 
- A5. Satu backend dan satu database cukup untuk skala satu fakultas.

---

## 2. Modul dan Tanggung Jawab
 
| Modul | Tanggung jawab |
|-------|----------------|
| Form Upload (UI) | Menampilkan form, validasi dasar di sisi klien, menampilkan pesan sukses/error |
| Backend API | Menerima request, cek login, meneruskan ke validasi |
| Validasi Input & Foto | Cek kolom wajib, format dan ukuran foto |
| Modul Laporan Barang | Menyimpan foto dan data barang (status awal: lost) |
| Modul Pencarian & Detail | Menampilkan barang yang baru diunggah ke pemilik |
| Database / Penyimpanan Foto | Menyimpan data barang dan file foto |
 
---

## 3. Diagram Arsitektur
 
![Arsitektur](architecture.png)
 
| Hubungan | Label |
|----------|-------|
| Form → Backend API | POST /barang (multipart) |
| Backend API → Validasi | cek format & ukuran |
| Validasi → Modul Laporan | data valid |
| Modul Laporan → Penyimpanan Foto | simpan foto |
| Modul Laporan → Database | INSERT (status: lost) |
| Modul Pencarian → Database | SELECT (langsung tampil) |
 
---

## 4. Alur Fitur: Upload Barang Ditemukan
 
**Alur normal**
1. Penemu login dan membuka form upload.
2. Penemu mengisi data barang, lokasi, tanggal, dan mengunggah foto.
3. Form dikirim ke Backend API, lalu data dan foto divalidasi.
4. Foto disimpan, data barang disimpan ke database dengan status `Ditemukan`.
5. Penemu melihat pesan sukses dan diarahkan menitipkan barang ke Satpam.
6. Barang langsung muncul di halaman pencarian.
7. Pemilik mencari barangnya dan melihat info serta status barang.
**Kondisi gagal: foto terlalu besar / format salah / penyimpanan gagal**
1. Validasi menemukan foto > 2 MB atau bukan JPG/PNG (atau penyimpanan error).
2. Proses dibatalkan, tidak ada data setengah tersimpan, barang tidak muncul di pencarian.
3. Backend mengembalikan error (400/500) dengan pesan jelas.
4. UI menampilkan pesan ("Foto maksimal 2 MB") dan isian form tetap terjaga, jadi penemu tinggal memperbaiki dan kirim ulang.
---

## 5. Dua Keputusan Desain dan Alasannya
 
**D1. Barang langsung tampil setelah diunggah (tanpa verifikasi admin)**
- Alasan: pemilik bisa menemukan barangnya secepat mungkin, dan admin tidak jadi hambatan. Penyalahgunaan dibatasi dengan wajib login dan validasi input.
- Trade-off: ada risiko laporan palsu/spam yang langsung tampil.
**D2. Foto disimpan terpisah dari database (database hanya menyimpan path/URL foto)**
- Alasan: database tetap ringan dan cepat saat pencarian, sedangkan foto yang ukurannya besar dikelola di penyimpanan khusus.
- Trade-off: dua tempat penyimpanan harus tetap sinkron. Kalau salah satu gagal, proses dibatalkan (sesuai alur kondisi gagal).
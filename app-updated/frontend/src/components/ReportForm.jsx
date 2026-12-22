import { useState } from 'react'
import api from '../api.js'
import { kataKerjaJenis } from '../utils.js'

const kosong = { namaPelapor: '', nimPelapor: '', namaBarang: '', idKategori: '', ciri: '', lokasi: '', tanggal: '', noWa: '' }

export default function ReportForm({ jenis, kategori, onSukses }) {
  const hilang = jenis === 'hilang'
  const [d, setD] = useState(kosong)
  const [foto, setFoto] = useState(null)
  const [galat, setGalat] = useState('')
  const [kirim, setKirim] = useState(false)
  const ubah = e => setD({ ...d, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setGalat('')
    if ([d.namaPelapor, d.nimPelapor, d.namaBarang, d.ciri, d.lokasi, d.tanggal, d.noWa].some(v => !v.trim()) || !d.idKategori) {
      return setGalat('Semua data wajib diisi.')
    }
    if (!/^\d{8,15}$/.test(d.nimPelapor.trim())) return setGalat('NIM harus berupa angka 8-15 digit.')
    if (!/^(\+62|0)8\d{7,12}$/.test(d.noWa.replace(/[\s-]/g, ''))) return setGalat('Nomor WhatsApp tidak valid.')
    if (!foto) return setGalat('Foto wajib diunggah.')
    if (!['image/jpeg', 'image/png'].includes(foto.type)) return setGalat('Format foto harus JPG atau PNG.')
    if (foto.size > 5 * 1024 * 1024) return setGalat('Ukuran foto maksimal 5 MB.')

    const form = new FormData()
    form.append('jenis', jenis)
    Object.entries(d).forEach(([k, v]) => form.append(k, v))
    form.append('foto', foto)

    setKirim(true)
    try {
      await api.buatLaporan(form)
      setD(kosong)
      setFoto(null)
      onSukses()
    } catch (err) {
      setGalat(err.message)
    }
    setKirim(false)
  }

  return (
    <form onSubmit={submit}>
      <div><label>Nama kamu</label><input name="namaPelapor" maxLength={100} value={d.namaPelapor} onChange={ubah} required /></div>
      <div><label>NIM</label><input name="nimPelapor" inputMode="numeric" maxLength={15} value={d.nimPelapor} onChange={ubah} required /></div>
      <div className="w"><label>Nama barang</label><input name="namaBarang" maxLength={100} value={d.namaBarang} onChange={ubah} required /></div>
      <div>
        <label>Kategori</label>
        <select name="idKategori" value={d.idKategori} onChange={ubah} required>
          <option value="">Pilih kategori</option>
          {kategori.map(k => <option key={k.idKategori} value={k.idKategori}>{k.namaKategori}</option>)}
        </select>
      </div>
      <div><label>Tanggal {kataKerjaJenis(jenis)}</label><input type="date" name="tanggal" value={d.tanggal} onChange={ubah} required /></div>
      <div className="w"><label>Ciri-ciri barang</label><textarea name="ciri" rows="3" maxLength={500} value={d.ciri} onChange={ubah} required /></div>
      <div className="w"><label>{hilang ? 'Lokasi terakhir' : 'Lokasi ditemukan'}</label><input name="lokasi" maxLength={150} value={d.lokasi} onChange={ubah} required /></div>
      <div className="w">
        <label>Nomor WhatsApp</label>
        <input name="noWa" type="tel" placeholder="08xxxxxxxxxx" maxLength={16} value={d.noWa} onChange={ubah} required />
        <div className="hint" style={{ marginTop: 4 }}>Dipakai supaya {hilang ? 'penemu' : 'pemilik'} bisa menghubungimu. Nomor ini terlihat di detail laporan.</div>
      </div>
      <div className="w">
        <label>Foto barang (JPG/PNG, maks 5 MB)</label>
        <input type="file" accept="image/jpeg,image/png" onChange={e => setFoto(e.target.files[0] ?? null)} required />
      </div>
      {galat && <div className="err">{galat}</div>}
      <div className="w"><button className="btn p" type="submit" disabled={kirim}>{kirim ? 'Mengirim...' : 'Kirim laporan'}</button></div>
    </form>
  )
}
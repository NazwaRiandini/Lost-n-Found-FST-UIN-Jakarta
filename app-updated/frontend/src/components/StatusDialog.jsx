import { useState } from 'react'
import api from '../api.js'
import Modal from './Modal.jsx'

const CATATAN_BAWAAN = 'Diserahkan ke pemilik (dikonfirmasi admin)'

// Popup "Ubah status jadi FOUND?" untuk admin
export default function StatusDialog({ item, onClose, onSelesai, onSesiHabis }) {
  const [catatan, setCatatan] = useState('')
  const [kirim, setKirim] = useState(false)
  const [galat, setGalat] = useState('')
  const terverifikasi = !!item.idVerifikator

  const ubah = async () => {
    setKirim(true)
    setGalat('')
    try {
      // Aturan UC-06: harus terverifikasi dulu. Kalau belum, dicatat otomatis di langkah yang sama.
      if (!terverifikasi) await api.verifikasi(item.idLaporan, catatan.trim() || CATATAN_BAWAAN)
      await api.selesai(item.idLaporan)
      onSelesai(item)
    } catch (e) {
      if (e.status === 401) return onSesiHabis()
      setGalat(e.message)
      setKirim(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <h2>Ubah status jadi FOUND?</h2>
      <div><b>{item.namaBarang}</b></div>
      <div className="m"><span>Pelapor: {item.namaPelapor} ({item.nimPelapor})</span></div>
      <p className="hint">Status berubah dari LOST ke FOUND, artinya barang sudah dikembalikan ke pemiliknya.</p>
      {!terverifikasi && (
        <textarea rows="2" placeholder={`Catatan serah terima (opsional). Bawaan: ${CATATAN_BAWAAN}`} value={catatan} onChange={e => setCatatan(e.target.value)} />
      )}
      {galat && <div className="err">{galat}</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn g" onClick={ubah} disabled={kirim}>{kirim ? 'Memproses...' : 'Ya, ubah ke FOUND'}</button>
        <button className="btn l" onClick={onClose} disabled={kirim}>Batal</button>
      </div>
    </Modal>
  )
}

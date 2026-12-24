import { useState } from 'react'
import api from '../api.js'
import Modal from './Modal.jsx'

// Popup konfirmasi hapus laporan (permanen) untuk admin
export default function HapusDialog({ item, onClose, onTerhapus, onSesiHabis }) {
  const [kirim, setKirim] = useState(false)
  const [galat, setGalat] = useState('')

  const hapus = async () => {
    setKirim(true)
    setGalat('')
    try {
      await api.hapus(item.idLaporan)
      onTerhapus(item)
    } catch (e) {
      if (e.status === 401) return onSesiHabis()
      setGalat(e.message)
      setKirim(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <h2>Hapus laporan ini?</h2>
      <div><b>{item.namaBarang}</b></div>
      <div className="m"><span>Pelapor: {item.namaPelapor} ({item.nimPelapor})</span></div>
      <p className="hint">Laporan dan fotonya dihapus permanen dan tidak bisa dikembalikan.</p>
      {galat && <div className="err">{galat}</div>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn hapus" onClick={hapus} disabled={kirim}>{kirim ? 'Menghapus...' : 'Ya, hapus'}</button>
        <button className="btn l" onClick={onClose} disabled={kirim}>Batal</button>
      </div>
    </Modal>
  )
}

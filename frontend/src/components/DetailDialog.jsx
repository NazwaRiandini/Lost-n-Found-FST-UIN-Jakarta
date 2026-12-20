import { useState } from 'react'
import api from '../api.js'
import Icon from './Icon.jsx'
import Modal from './Modal.jsx'
import { formatTanggal, labelJenis, waLink } from '../utils.js'

export default function DetailDialog({ item, admin, onClose, onChanged, notify }) {
  const [catatan, setCatatan] = useState(item.catatanVerifikasi ?? '')
  const selesai = item.status === 'selesai'
  const terverifikasi = !!item.idVerifikator

  const jalankan = async (aksi, pesan) => {
    try {
      await aksi()
      notify(pesan)
      onChanged()
    } catch (e) {
      notify(e.message)
    }
  }
  const simpanVerifikasi = () => {
    if (!catatan.trim()) return notify('Catatan verifikasi tidak boleh kosong')
    jalankan(() => api.verifikasi(item.idLaporan, catatan.trim()), 'Verifikasi tersimpan')
  }
  const tandaiSelesai = () => {
    if (!terverifikasi) return notify('Verifikasi harus dilakukan lebih dulu')
    if (!window.confirm('Barang sudah diserahkan ke pemilik? Ubah status jadi selesai?')) return
    jalankan(() => api.selesai(item.idLaporan), 'Status diubah menjadi FOUND')
  }

  return (
    <Modal onClose={onClose}>
      {item.foto && <img src={item.foto} alt={item.namaBarang} />}
      <h2>{item.namaBarang}</h2>
      <div>
        <span className="chip">{labelJenis(item.jenis)}</span>
        <span className="chip">{item.namaKategori}</span>
        <span className="chip">{selesai ? 'FOUND (selesai)' : 'LOST (aktif)'}</span>
      </div>
      <div>{item.ciri}</div>
      <div className="m"><Icon name="pin" /><span>{item.lokasi}</span></div>
      <div className="m"><Icon name="cal" /><span>{formatTanggal(item.tanggal)}</span></div>
      <div className="m"><span>Pelapor: {item.namaPelapor}{item.nimPelapor && ` (${item.nimPelapor})`}</span></div>
      {item.noWa && <div className="m"><span>WhatsApp pelapor: <a href={waLink(item.noWa)} target="_blank" rel="noopener noreferrer">{item.noWa}</a></span></div>}
      {terverifikasi && <span className="vf"><Icon name="ok" />Terverifikasi Tatap Muka: {item.catatanVerifikasi}</span>}
      {admin && !selesai && (
        <>
          <hr style={{ width: '100%', border: '1px solid var(--bd)' }} />
          <b>Panel admin</b>
          <textarea rows="2" placeholder="Catatan hasil verifikasi kepemilikan (tatap muka)" value={catatan} onChange={e => setCatatan(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" onClick={simpanVerifikasi}>Simpan verifikasi</button>
            <button className="btn g" onClick={tandaiSelesai}>Tandai selesai (FOUND)</button>
          </div>
        </>
      )}
      <div><button className="btn l" onClick={onClose}>Tutup</button></div>
    </Modal>
  )
}

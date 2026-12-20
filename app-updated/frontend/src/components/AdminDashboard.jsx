import { useEffect, useState } from 'react'
import api from '../api.js'
import Icon from './Icon.jsx'
import { formatTanggal, labelJenis } from '../utils.js'

export default function AdminDashboard({ versi, onDetail }) {
  const [r, setR] = useState(null)
  const [aktif, setAktif] = useState([])
  const [galat, setGalat] = useState('')

  useEffect(() => {
    Promise.all([api.ringkasan(), api.laporan({ status: 'aktif' })])
      .then(([a, b]) => { setR(a); setAktif(b); setGalat('') })
      .catch(e => setGalat(e.message))
  }, [versi])

  if (galat) return <div className="empty"><Icon name="info" />{galat}</div>
  if (!r) return <div className="empty"><Icon name="box" />Memuat data...</div>
  const kartu = [[r.total, 'Total laporan'], [r.aktif, 'LOST (aktif)'], [r.selesai, 'FOUND (selesai)'], [r.belumDiverifikasi, 'Belum diverifikasi']]
  return (
    <div className="card">
      <h2>Admin Dashboard</h2>
      <p className="sub">Verifikasi kepemilikan dilakukan tatap muka, lalu hasilnya dicatat di sini.</p>
      <div className="stat">{kartu.map(([n, label]) => <div key={label}><b>{n}</b><span>{label}</span></div>)}</div>
      {aktif.length === 0 && <div className="empty">Tidak ada laporan aktif.</div>}
      {aktif.map(i => (
        <div className="row" key={i.idLaporan}>
          <div>
            <b>{i.namaBarang}</b>
            <small>{labelJenis(i.jenis)} · {i.namaPelapor} (NIM {i.nimPelapor}) · {i.lokasi} · {formatTanggal(i.tanggal)}</small>
          </div>
          {i.idVerifikator && <span className="vf"><Icon name="ok" />Terverifikasi</span>}
          <button className="btn l" onClick={() => onDetail(i)}>Proses</button>
        </div>
      ))}
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import api, { ambilToken, simpanToken } from './api.js'
import { useTema, useToast } from './hooks.js'
import Header from './components/Header.jsx'
import ItemList from './components/ItemList.jsx'
import DetailDialog from './components/DetailDialog.jsx'
import StatusDialog from './components/StatusDialog.jsx'
import HapusDialog from './components/HapusDialog.jsx'
import AdminLogin from './components/AdminLogin.jsx'
import Icon from './components/Icon.jsx'

export default function AdminApp() {
  const [admin, setAdmin] = useState(ambilToken() ? undefined : null) // undefined = cek sesi, null = belum login
  const [kategori, setKategori] = useState([])
  const [ringkasan, setRingkasan] = useState(null)
  const [detail, setDetail] = useState(null)
  const [ubahStatus, setUbahStatus] = useState(null)
  const [hapus, setHapus] = useState(null)
  const [versi, setVersi] = useState(0)
  const [dark, toggleDark] = useTema()
  const [toast, setToast] = useToast()

  const keluar = useCallback(() => { simpanToken(null); setAdmin(null); setRingkasan(null) }, [])

  useEffect(() => {
    if (!ambilToken()) return
    api.saya()
      .then(r => (r.pengguna.peran === 'admin' ? setAdmin(r.pengguna) : keluar()))
      .catch(keluar)
  }, [keluar])

  useEffect(() => { api.kategori().then(setKategori).catch(() => {}) }, [])

  useEffect(() => {
    if (!admin) return
    api.ringkasan().then(setRingkasan).catch(e => e.status === 401 && keluar())
  }, [admin, versi, keluar])

  const berhasilLogin = ({ token, pengguna }) => { simpanToken(token); setAdmin(pengguna); setToast('Login admin berhasil') }
  const selesai = item => { setUbahStatus(null); setVersi(v => v + 1); setToast(`"${item.namaBarang}" sekarang berstatus FOUND`) }
  const terhapus = item => { setHapus(null); setVersi(v => v + 1); setToast(`Laporan "${item.namaBarang}" dihapus`) }
  const sesiHabis = () => { setUbahStatus(null); setHapus(null); keluar(); setToast('Sesi habis, silakan login ulang') }

  const kartu = ringkasan && [[ringkasan.total, 'Total laporan'], [ringkasan.aktif, 'LOST (aktif)'], [ringkasan.selesai, 'FOUND (selesai)'], [ringkasan.belumDiverifikasi, 'Belum diverifikasi']]

  return (
    <>
      <Header admin={admin || null} dark={dark} onToggleDark={toggleDark} onLogout={keluar} />
      <main>
        {admin === undefined && <div className="empty"><Icon name="box" />Memeriksa sesi...</div>}
        {admin === null && <AdminLogin onBerhasil={berhasilLogin} />}
        {admin && (
          <>
            <div className="card" style={{ marginBottom: 22 }}>
              <h2>Dashboard Admin</h2>
              <p className="sub">Pantau semua laporan. Klik label <b>LOST</b> di pojok foto barang untuk mengubahnya jadi <b>FOUND</b> setelah barang dikembalikan ke pemiliknya.</p>
              {kartu && <div className="stat">{kartu.map(([n, label]) => <div key={label}><b>{n}</b><span>{label}</span></div>)}</div>}
            </div>
            <ItemList kategori={kategori} versi={versi} onDetail={setDetail} onUbahStatus={setUbahStatus} onHapus={setHapus} />
          </>
        )}
      </main>
      {detail && <DetailDialog item={detail} admin onClose={() => setDetail(null)} />}
      {ubahStatus && <StatusDialog item={ubahStatus} onClose={() => setUbahStatus(null)} onSelesai={selesai} onSesiHabis={sesiHabis} />}
      {hapus && <HapusDialog item={hapus} onClose={() => setHapus(null)} onTerhapus={terhapus} onSesiHabis={sesiHabis} />}
      {toast && <div className="toast">{toast}</div>}
    </>
  )
}

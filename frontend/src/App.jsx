import { useCallback, useEffect, useState } from 'react'
import api, { ambilToken, simpanToken } from './api.js'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import NavTabs from './components/NavTabs.jsx'
import Footer from './components/Footer.jsx'
import InfoPage from './components/InfoPage.jsx'
import ItemList from './components/ItemList.jsx'
import ReportForm from './components/ReportForm.jsx'
import AdminDashboard from './components/AdminDashboard.jsx'
import DetailDialog from './components/DetailDialog.jsx'
import AuthDialog from './components/AuthDialog.jsx'

const temaAwal = () => {
  const t = localStorage.getItem('lf_tema')
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
}

export default function App() {
  const [admin, setAdmin] = useState(null) // data admin kalau sedang login, selain itu null
  const [tab, setTab] = useState('list')
  const [kategori, setKategori] = useState([])
  const [detail, setDetail] = useState(null)
  const [authBuka, setAuthBuka] = useState(false)
  const [toast, setToast] = useState('')
  const [versi, setVersi] = useState(0) // dinaikkan setiap data berubah supaya daftar dimuat ulang
  const [dark, setDark] = useState(temaAwal)

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('lf_tema', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!ambilToken()) return
    api.saya()
      .then(r => (r.pengguna.peran === 'admin' ? setAdmin(r.pengguna) : simpanToken(null)))
      .catch(() => simpanToken(null))
  }, [])

  useEffect(() => { api.kategori().then(setKategori).catch(() => {}) }, [])

  const berhasilLogin = ({ token, pengguna }) => {
    simpanToken(token); setAdmin(pengguna); setAuthBuka(false); setVersi(v => v + 1); setToast('Login admin berhasil')
  }
  const logout = () => { simpanToken(null); setAdmin(null); setTab('list'); setVersi(v => v + 1) }
  const dataBerubah = useCallback(() => { setVersi(v => v + 1); setDetail(null) }, [])

  return (
    <>
      <Header admin={admin} dark={dark} onToggleDark={() => setDark(d => !d)} onLoginAdmin={() => setAuthBuka(true)} onLogout={logout} />
      <Hero />
      <NavTabs tab={tab} onChange={setTab} admin={!!admin} />
      <main>
        {tab === 'info' && <InfoPage />}
        {tab === 'list' && <ItemList kategori={kategori} versi={versi} onDetail={setDetail} />}
        {(tab === 'temuan' || tab === 'hilang') && (
          <div className="card">
            <h2>{tab === 'temuan' ? 'Lapor Barang Temuan' : 'Lapor Barang Hilang'}</h2>
            <p className="sub">{tab === 'temuan' ? 'Nemu barang di area FST? Isi form ini biar pemiliknya bisa menemukannya.' : 'Isi form ini supaya kehilanganmu bisa dicocokkan dengan barang temuan.'}</p>
            <ReportForm key={tab} jenis={tab === 'temuan' ? 'ditemukan' : 'hilang'} kategori={kategori}
              onSukses={() => { setToast('Laporan tersimpan, status awal: LOST (aktif)'); setVersi(v => v + 1); setTab('list') }} />
          </div>
        )}
        {tab === 'admin' && admin && <AdminDashboard versi={versi} onDetail={setDetail} />}
      </main>
      <Footer onInfo={() => { setTab('info'); scrollTo({ top: 0, behavior: 'smooth' }) }} />
      {detail && <DetailDialog item={detail} admin={!!admin} onClose={() => setDetail(null)} onChanged={dataBerubah} notify={setToast} />}
      {authBuka && <AuthDialog onClose={() => setAuthBuka(false)} onBerhasil={berhasilLogin} />}
      {toast && <div className="toast">{toast}</div>}
    </>
  )
}

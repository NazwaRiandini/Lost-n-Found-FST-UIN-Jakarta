import { useEffect, useState } from 'react'
import api from './api.js'
import { useTema, useToast } from './hooks.js'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import NavTabs from './components/NavTabs.jsx'
import Footer from './components/Footer.jsx'
import InfoPage from './components/InfoPage.jsx'
import ItemList from './components/ItemList.jsx'
import ReportForm from './components/ReportForm.jsx'
import DetailDialog from './components/DetailDialog.jsx'

export default function App() {
  const [tab, setTab] = useState('list')
  const [kategori, setKategori] = useState([])
  const [detail, setDetail] = useState(null)
  const [versi, setVersi] = useState(0) // dinaikkan setiap data berubah supaya daftar dimuat ulang
  const [dark, toggleDark] = useTema()
  const [toast, setToast] = useToast()

  useEffect(() => { api.kategori().then(setKategori).catch(() => {}) }, [])

  return (
    <>
      <Header dark={dark} onToggleDark={toggleDark} />
      <Hero />
      <NavTabs tab={tab} onChange={setTab} />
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
      </main>
      <Footer onInfo={() => { setTab('info'); scrollTo({ top: 0, behavior: 'smooth' }) }} />
      {detail && <DetailDialog item={detail} onClose={() => setDetail(null)} />}
      {toast && <div className="toast">{toast}</div>}
    </>
  )
}

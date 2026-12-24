import { useEffect, useState } from 'react'
import api from '../api.js'
import Icon from './Icon.jsx'
import ItemCard from './ItemCard.jsx'

function Seg({ options, value, onChange, biru }) {
  return (
    <div className={'seg' + (biru ? ' b' : '')}>
      {options.map(([v, label]) => (
        <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  )
}

export default function ItemList({ kategori, versi, onDetail, onUbahStatus, onHapus }) {
  const [kataKunci, setKataKunci] = useState('')
  const [status, setStatus] = useState('all')
  const [jenis, setJenis] = useState('all')
  const [idKategori, setIdKategori] = useState('')
  const [items, setItems] = useState(null)
  const [galat, setGalat] = useState('')

  useEffect(() => {
    let batal = false
    const t = setTimeout(() => {
      api.laporan({ kataKunci: kataKunci.trim(), status, jenis, idKategori })
        .then(d => { if (!batal) { setItems(d); setGalat('') } })
        .catch(e => { if (!batal) setGalat(e.message) })
    }, 250)
    return () => { batal = true; clearTimeout(t) }
  }, [kataKunci, status, jenis, idKategori, versi])

  return (
    <section>
      <div className="sw">
        <Icon name="search" />
        <input value={kataKunci} onChange={e => setKataKunci(e.target.value)} placeholder="Cari barang temuan (contoh: tumblr, dompet).." />
      </div>
      <div className="fr">
        <Seg value={status} onChange={setStatus} options={[['all', 'Semua'], ['aktif', 'LOST'], ['selesai', 'FOUND']]} />
        <Seg biru value={jenis} onChange={setJenis} options={[['all', 'Semua Tipe'], ['ditemukan', 'Barang Temuan'], ['hilang', 'Barang Hilang']]} />
      </div>
      <div className="cats">
        <button className={idKategori === '' ? 'on' : ''} onClick={() => setIdKategori('')}>Semua Kategori</button>
        {kategori.map(k => (
          <button key={k.idKategori} className={idKategori === String(k.idKategori) ? 'on' : ''} onClick={() => setIdKategori(String(k.idKategori))}>
            {k.namaKategori}
          </button>
        ))}
      </div>
      {galat && <div className="empty"><Icon name="info" />{galat}</div>}
      {!galat && items === null && <div className="empty"><Icon name="box" />Memuat data...</div>}
      {!galat && items && (
        <>
          <div className="cnt">Menampilkan <b>{items.length}</b> laporan barang</div>
          {items.length === 0 ? (
            <div className="empty"><Icon name="search" />{kataKunci ? 'Barang tidak ditemukan. Coba ubah kata kunci atau filter.' : 'Belum ada laporan yang masuk.'}</div>
          ) : (
            <div className="grid">{items.map(i => <ItemCard key={i.idLaporan} item={i} onDetail={onDetail} onUbahStatus={onUbahStatus} onHapus={onHapus} />)}</div>
          )}
        </>
      )}
    </section>
  )
}

import { useEffect, useMemo, useState } from 'react'
import api from '../api.js'
import Icon from './Icon.jsx'
import ItemCard from './ItemCard.jsx'

function Seg({ options, value, onChange, biru }) {
  return (
    <div className={'seg' + (biru ? ' b' : '')}>
      {options.map(([v, label]) => (
        <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export default function ItemList({ kategori, versi, onDetail, onUbahStatus, onHapus }) {
  const [kataKunci, setKataKunci] = useState('')
  const [status, setStatus] = useState('all')
  const [jenis, setJenis] = useState('all')
  const [idKategori, setIdKategori] = useState('')
  const [dariTanggal, setDariTanggal] = useState('')
  const [sampaiTanggal, setSampaiTanggal] = useState('')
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

  const filteredItems = useMemo(() => {
    if (!items) return null
    if (!dariTanggal && !sampaiTanggal) return items

    const startMs = dariTanggal ? new Date(`${dariTanggal}T00:00:00`).getTime() : -Infinity
    const endMs = sampaiTanggal ? new Date(`${sampaiTanggal}T23:59:59.999`).getTime() : Infinity

    return items.filter(i => {
      const raw = i.tanggalKejadian || i.tanggal || i.createdAt || i.created_at
      if (!raw) return false
      const tglMs = new Date(raw).getTime()
      if (Number.isNaN(tglMs)) return false
      return tglMs >= startMs && tglMs <= endMs
    })
  }, [items, dariTanggal, sampaiTanggal])

  const resetSemua = () => {
    setKataKunci('')
    setStatus('all')
    setJenis('all')
    setIdKategori('')
    setDariTanggal('')
    setSampaiTanggal('')
  }

  return (
    <section>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '14px',
        }}
      >
        <div
          className="sw"
          style={{
            flex: '1 1 260px',
            margin: 0,
          }}
        >
          <Icon name="search" />
          <input
            value={kataKunci}
            onChange={e => setKataKunci(e.target.value)}
            placeholder="Cari barang temuan (contoh: tumblr, dompet).."
          />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'nowrap',
            flexShrink: 0,
          }}
        >
          <input
            type="date"
            value={dariTanggal}
            max={sampaiTanggal || undefined}
            onChange={e => setDariTanggal(e.target.value)}
            title="Dari tanggal"
            style={{
              width: '132px',
              minWidth: '132px',
              padding: '10px 10px',
              borderRadius: '999px',
              border: '1px solid #334155',
              background: '#0f172a',
              color: '#f8fafc',
              fontSize: '12px',
              colorScheme: 'dark',
            }}
          />
          <span style={{ fontSize: '12px', opacity: 0.7 }}>–</span>
          <input
            type="date"
            value={sampaiTanggal}
            min={dariTanggal || undefined}
            onChange={e => setSampaiTanggal(e.target.value)}
            title="Sampai tanggal"
            style={{
              width: '132px',
              minWidth: '132px',
              padding: '10px 10px',
              borderRadius: '999px',
              border: '1px solid #334155',
              background: '#0f172a',
              color: '#f8fafc',
              fontSize: '12px',
              colorScheme: 'dark',
            }}
          />
          {(dariTanggal || sampaiTanggal || kataKunci) && (
            <button
              type="button"
              onClick={resetSemua}
              style={{
                padding: '10px 14px',
                borderRadius: '999px',
                border: '1px solid #334155',
                background: '#1e293b',
                color: '#f8fafc',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Reset
            </button>
          )}
        </div>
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
      {!galat && filteredItems === null && <div className="empty"><Icon name="box" />Memuat data...</div>}
      {!galat && filteredItems && (
        <>
          <div className="cnt">Menampilkan <b>{filteredItems.length}</b> laporan barang</div>
          {filteredItems.length === 0 ? (
            <div className="empty">
              <Icon name="search" />
              {kataKunci || dariTanggal || sampaiTanggal
                ? 'Barang tidak ditemukan. Coba ubah kata kunci atau filter.'
                : 'Belum ada laporan yang masuk.'}
            </div>
          ) : (
            <div className="grid">
              {filteredItems.map(i => (
                <ItemCard key={i.idLaporan} item={i} onDetail={onDetail} onUbahStatus={onUbahStatus} onHapus={onHapus} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
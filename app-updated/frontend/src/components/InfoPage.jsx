import Icon from './Icon.jsx'

const langkah = [
  ['gift', 'Nemu barang?', 'Lapor lewat Barang Temuan, unggah foto, lalu cantumkan lokasi ditemukannya.'],
  ['file', 'Kehilangan barang?', 'Isi form Barang Hilang beserta detail ciri barang dan nomor aktif untuk koordinasi admin.'],
  ['search', 'Cari barang', 'Gunakan kolom pencarian atau filter status untuk memantau laporan yang masih berjalan.'],
  ['shield', 'Pengambilan & verifikasi', 'Datang langsung ke admin untuk verifikasi kepemilikan sebelum mengambil barang; setelah diserahkan, status diubah jadi FOUND.']
]

export default function InfoPage() {
  return (
    <div className="card">
      <h2>Gimana cara pakainya?</h2>
      <p className="sub">Empat langkah singkat untuk melaporkan, mencari, dan mengembalikan barang.</p>
      <div className="steps">
        {langkah.map(([ikon, judul, isi]) => (
          <div className="st" key={judul}>
            <div className="ci"><Icon name={ikon} /></div>
            <b>{judul}</b>
            <p>{isi}</p>
          </div>
        ))}
      </div>
      <div className="lg">
        <span className="bd" style={{ position: 'static' }}>LOST</span> laporan aktif
        <span className="bd f" style={{ position: 'static' }}>FOUND</span> selesai, barang sudah kembali ke pemilik
      </div>
    </div>
  )
}

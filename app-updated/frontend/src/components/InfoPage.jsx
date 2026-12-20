import Icon from './Icon.jsx'

const langkah = [
  ['gift', 'Nemu barang?', 'Lapor lewat “Lapor Barang Temuan”, upload foto, dan sebutkan lokasinya.'],
  ['file', 'Kehilangan barang?', 'Catat lewat “Lapor Barang Hilang” beserta nomor WhatsApp kamu.'],
  ['search', 'Cari barang', 'Pakai kolom pencarian. Hanya laporan aktif yang akan muncul.'],
  ['shield', 'Verifikasi admin', 'Admin memverifikasi pemilik secara tatap muka, lalu status jadi FOUND setelah barang diserahkan.']
]

export default function InfoPage() {
  return (
    <div className="card">
      <h2>Gimana cara pakainya?</h2>
      <p className="sub">Empat langkah simpel buat nemuin atau mengembalikan barang.</p>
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

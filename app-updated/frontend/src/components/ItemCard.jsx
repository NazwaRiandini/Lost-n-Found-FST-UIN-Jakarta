import Icon from './Icon.jsx'
import { formatTanggal, kataKerjaJenis, labelJenis, urlGambar } from '../utils.js'

// onUbahStatus dan onHapus hanya diberikan di dashboard admin
export default function ItemCard({ item, onDetail, onUbahStatus, onHapus }) {
  const kataKerja = kataKerjaJenis(item.jenis)
  const selesai = item.status === 'selesai'
  return (
    <div className="it">
      <div className="ph">
        {item.foto ? <img src={urlGambar(item.foto)} alt={item.namaBarang} /> : <Icon name="box" />}
        <span className="tg">{labelJenis(item.jenis)}</span>
        {selesai || !onUbahStatus ? (
          <span className={'bd' + (selesai ? ' f' : '')}>{selesai ? 'FOUND' : 'LOST'}</span>
        ) : (
          <button className="bd klik" title="Klik untuk ubah status jadi FOUND" onClick={() => onUbahStatus(item)}>
            LOST<Icon name="down" />
          </button>
        )}
      </div>
      <div className="in">
        <h3>{item.namaBarang}</h3>
        <div className="m"><Icon name="pin" /><span>Lokasi {kataKerja}: {item.lokasi}</span></div>
        <div className="m"><Icon name="cal" /><span>Tanggal {kataKerja}: {formatTanggal(item.tanggal)}</span></div>
        {item.nimPelapor && <div className="m"><span>Pelapor: {item.namaPelapor} ({item.nimPelapor})</span></div>}
        {item.idVerifikator && <span className="vf"><Icon name="ok" />Terverifikasi Tatap Muka</span>}
        <div className="aks">
          <button className="btn" onClick={() => onDetail(item)}>Detail</button>
          {onHapus && <button className="btn hapus" onClick={() => onHapus(item)}>Hapus</button>}
        </div>
      </div>
    </div>
  )
}
import Icon from './Icon.jsx'
import { formatTanggal, kataKerjaJenis, labelJenis } from '../utils.js'

export default function ItemCard({ item, onDetail }) {
  const kataKerja = kataKerjaJenis(item.jenis)
  const selesai = item.status === 'selesai'
  return (
    <div className="it">
      <div className="ph">
        {item.foto ? <img src={item.foto} alt={item.namaBarang} /> : <Icon name="box" />}
        <span className="tg">{labelJenis(item.jenis)}</span>
        <span className={'bd' + (selesai ? ' f' : '')}>{selesai ? 'FOUND' : 'LOST'}</span>
      </div>
      <div className="in">
        <h3>{item.namaBarang}</h3>
        <div className="m"><Icon name="pin" /><span>Lokasi {kataKerja}: {item.lokasi}</span></div>
        <div className="m"><Icon name="cal" /><span>Tanggal {kataKerja}: {formatTanggal(item.tanggal)}</span></div>
        {item.idVerifikator && <span className="vf"><Icon name="ok" />Terverifikasi Tatap Muka</span>}
        <button className="btn" onClick={() => onDetail(item)}>Detail</button>
      </div>
    </div>
  )
}

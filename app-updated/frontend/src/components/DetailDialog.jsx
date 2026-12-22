import { useState } from 'react'
import Icon from './Icon.jsx'
import Modal from './Modal.jsx'
import { formatTanggal, labelJenis, urlGambar, waLink } from '../utils.js'

// admin = true hanya diberikan dari dashboard admin (menampilkan data pribadi pelapor)
export default function DetailDialog({ item, admin, onClose }) {
  const [isLandscape, setIsLandscape] = useState(false)
  const selesai = item.status === 'selesai'
  const terverifikasi = !!item.idVerifikator

  const handleImgLoad = e => {
    const { naturalWidth, naturalHeight } = e.target
    setIsLandscape(naturalWidth > naturalHeight)
  }

  return (
    <Modal onClose={onClose} className={isLandscape ? 'dlg-wide' : ''}>
      {item.foto && (
        <div className={`detail-ph${isLandscape ? ' is-landscape' : ' is-portrait'}`}>
          <img src={urlGambar(item.foto)} alt={item.namaBarang} onLoad={handleImgLoad} />
        </div>
      )}
      <h2>{item.namaBarang}</h2>
      <div>
        <span className="chip">{labelJenis(item.jenis)}</span>
        <span className="chip">{item.namaKategori}</span>
        <span className="chip">{selesai ? 'FOUND (selesai)' : 'LOST (aktif)'}</span>
      </div>
      <div>{item.ciri}</div>
      <div className="m"><Icon name="pin" /><span>{item.lokasi}</span></div>
      <div className="m"><Icon name="cal" /><span>{formatTanggal(item.tanggal)}</span></div>
      {admin && (
        <>
          <div className="m"><span>Pelapor: {item.namaPelapor}{item.nimPelapor && ` (${item.nimPelapor})`}</span></div>
          {item.noWa && (
            <div className="m">
              <span>WhatsApp pelapor: <a href={waLink(item.noWa)} target="_blank" rel="noopener noreferrer">{item.noWa}</a></span>
            </div>
          )}
        </>
      )}
      {terverifikasi && <span className="vf"><Icon name="ok" />Terverifikasi Tatap Muka: {item.catatanVerifikasi}</span>}
      <div><button className="btn l" onClick={onClose}>Tutup</button></div>
    </Modal>
  )
}
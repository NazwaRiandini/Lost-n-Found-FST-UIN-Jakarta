import { useState } from 'react'
import api from '../api.js'
import Modal from './Modal.jsx'

// Login khusus admin pengelola. Pelapor tidak perlu login.
export default function AuthDialog({ onClose, onBerhasil }) {
  const [d, setD] = useState({ username: '', kataSandi: '' })
  const [galat, setGalat] = useState('')
  const [kirim, setKirim] = useState(false)
  const ubah = e => setD({ ...d, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setGalat('')
    setKirim(true)
    try {
      const res = await api.masuk(d.username, d.kataSandi)
      if (res.pengguna.peran !== 'admin') throw new Error('Akun ini bukan admin.')
      onBerhasil(res)
    } catch (err) {
      setGalat(err.message)
    }
    setKirim(false)
  }

  return (
    <Modal onClose={onClose}>
      <h2>Login Admin</h2>
      <p className="hint">Khusus admin pengelola untuk verifikasi laporan. Untuk melapor barang, tidak perlu login.</p>
      <form className="fl" style={{ display: 'grid', gridTemplateColumns: '1fr' }} onSubmit={submit}>
        <div><label>Username</label><input name="username" autoComplete="username" value={d.username} onChange={ubah} /></div>
        <div><label>Kata sandi</label><input name="kataSandi" type="password" autoComplete="current-password" value={d.kataSandi} onChange={ubah} /></div>
        {galat && <div className="err">{galat}</div>}
        <button className="btn p" type="submit" disabled={kirim}>{kirim ? 'Memproses...' : 'Masuk'}</button>
      </form>
    </Modal>
  )
}

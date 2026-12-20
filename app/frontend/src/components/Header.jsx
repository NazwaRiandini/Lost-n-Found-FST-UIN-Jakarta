import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'

export default function Header({ admin, dark, onToggleDark, onLoginAdmin, onLogout }) {
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const tutup = () => setMenu(false)
    document.addEventListener('click', tutup)
    return () => document.removeEventListener('click', tutup)
  }, [])
  return (
    <header>
      <div className="wrap">
        <div className="logo"><Icon name="idcard" /></div>
        <div className="brand"><b>Lost &amp; Found</b><small>FST UIN Jakarta</small></div>
        <div className="sp" />
        <button className="ic" onClick={onToggleDark} title="Mode terang/gelap"><Icon name={dark ? 'sun' : 'moon'} /></button>
        <div className="acc">
          {admin ? (
            <button className="pill" onClick={e => { e.stopPropagation(); setMenu(m => !m) }}>
              <span className="dot" />Admin<Icon name="down" />
            </button>
          ) : (
            <button className="pill" onClick={onLoginAdmin}><Icon name="lock" />Login Admin</button>
          )}
          {admin && menu && (
            <div className="menu" onClick={e => e.stopPropagation()}>
              <b>{admin.nama}</b>
              Admin Pengelola
              <button className="btn l" style={{ marginTop: 10 }} onClick={onLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

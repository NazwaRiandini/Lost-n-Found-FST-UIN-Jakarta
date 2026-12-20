import Icon from './Icon.jsx'

export default function Locked({ onLogin }) {
  return (
    <div className="empty">
      <Icon name="lock" />
      Silakan login dulu untuk melihat dan melaporkan barang.
      <div><button className="btn p" style={{ marginTop: 14 }} onClick={onLogin}>Login</button></div>
    </div>
  )
}

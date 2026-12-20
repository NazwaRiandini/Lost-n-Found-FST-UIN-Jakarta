import Icon from './Icon.jsx'

export default function NavTabs({ tab, onChange, admin }) {
  const tabs = [
    ['info', 'info', 'Informasi'],
    ['list', 'filter', 'Daftar Barang Temuan'],
    ['temuan', 'plus', 'Lapor Barang Temuan'],
    ['hilang', 'file', 'Lapor Barang Hilang']
  ]
  if (admin) tabs.push(['admin', 'shield', 'Admin Dashboard'])
  return (
    <nav>
      {tabs.map(([id, ikon, label]) => (
        <button key={id} className={tab === id ? 'on' : ''} onClick={() => onChange(id)}>
          <Icon name={ikon} />{label}
        </button>
      ))}
    </nav>
  )
}

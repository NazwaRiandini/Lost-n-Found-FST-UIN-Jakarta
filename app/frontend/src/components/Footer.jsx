export default function Footer({ onInfo }) {
  return (
    <footer>
      <div className="wrap">
        <div><span className="lg2">L</span><b>Lost &amp; Found FST</b> • UIN Syarif Hidayatullah Jakarta</div>
        <div>© 2026 RPL • Program Studi Teknik Informatika</div>
        <div>
          <button onClick={onInfo}>Informasi</button>
          <a href="https://fst.uinjkt.ac.id" target="_blank" rel="noopener noreferrer">Website FST</a>
        </div>
      </div>
    </footer>
  )
}

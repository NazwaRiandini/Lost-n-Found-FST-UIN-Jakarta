// Pembatas sederhana: maksimal `maks` permintaan per IP dalam `jendelaMs` milidetik.
// Perlu karena pelaporan terbuka untuk umum (mencegah spam) dan login admin (mencegah tebak kata sandi).
export const batasiLaju = ({ maks, jendelaMs, pesan }) => {
  const catatan = new Map()
  return (req, res, next) => {
    const sekarang = Date.now()
    const waktu = (catatan.get(req.ip) ?? []).filter(t => sekarang - t < jendelaMs)
    if (waktu.length >= maks) return res.status(429).json({ pesan })
    waktu.push(sekarang)
    catatan.set(req.ip, waktu)
    next()
  }
}

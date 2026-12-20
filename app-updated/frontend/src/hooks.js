import { useEffect, useState } from 'react'

const temaAwal = () => {
  const t = localStorage.getItem('lf_tema')
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
}

// Mode terang/gelap, dipakai halaman mahasiswa dan halaman admin
export const useTema = () => {
  const [dark, setDark] = useState(temaAwal)
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('lf_tema', dark ? 'dark' : 'light')
  }, [dark])
  return [dark, () => setDark(d => !d)]
}

// Pesan singkat yang hilang sendiri setelah 3,2 detik
export const useToast = () => {
  const [toast, setToast] = useState('')
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [toast])
  return [toast, setToast]
}

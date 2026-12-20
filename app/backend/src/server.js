import express from 'express'
import cors from 'cors'
import { pathToFileURL } from 'node:url'
import { config } from './config.js'
import routes from './routes.js'

export const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(config.uploadDir))
app.use('/api', routes)
app.use('/api', (req, res) => res.status(404).json({ pesan: 'Endpoint tidak ditemukan.' }))
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ pesan: 'Terjadi kesalahan pada server.' })
})

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(config.port, () => console.log(`Backend berjalan di http://localhost:${config.port}`))
}

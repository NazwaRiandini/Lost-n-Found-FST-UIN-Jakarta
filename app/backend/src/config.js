import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// Baca .env sederhana (tanpa library tambahan)
const envFile = path.join(rootDir, '.env')
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/)
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2]
  }
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-ganti-saat-deploy',
  adminNim: process.env.ADMIN_NIM || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  dbPath: process.env.DB_PATH || path.join(rootDir, 'data', 'lostfound.db'),
  uploadDir: process.env.UPLOAD_DIR || path.join(rootDir, 'uploads'),
  maxFotoBytes: 5 * 1024 * 1024
}

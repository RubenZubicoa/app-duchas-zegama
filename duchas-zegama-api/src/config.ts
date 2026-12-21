import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

dotenv.config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env'),
})

function read(name: string) {
  return process.env[name]?.trim() ?? ''
}

function codeListPath() {
  const configured = read('ACCESS_DB_PATH')
  if (configured) return resolve(configured)
  const besideSource = resolve(dirname(fileURLToPath(import.meta.url)), '../data/codigos.json')
  if (existsSync(besideSource)) return besideSource
  return resolve(process.cwd(), 'data/codigos.json')
}

const requiredNames = [
  'JWT_SECRET',
  'MONGO_URI',
  'MONGO_DB_NAME',
  'INCIDENT_NOTIFY_EMAIL',
  'STRIPE_SECRET_KEY',
  'STRIPE_PRICE_ID',
] as const

export function configError() {
  const missing: string[] = requiredNames.filter((name) => !read(name))
  if (!process.env.VERCEL) {
    const port = Number(process.env.PORT)
    if (!Number.isInteger(port) || port <= 0) missing.push('PORT')
  }
  if (missing.length === 0) return null
  return `Falta la variable de entorno ${missing.join(', ')}.`
}

export const config = {
  port: Number(process.env.PORT),
  jwtSecret: read('JWT_SECRET'),
  mongoUri: read('MONGO_URI'),
  mongoDbName: read('MONGO_DB_NAME'),
  corsOrigin: read('CORS_ORIGIN') || 'http://localhost:5173',
  frontendUrl: (read('FRONTEND_URL') || read('CORS_ORIGIN') || 'http://localhost:5173').replace(/\/+$/, ''),
  incidentNotifyEmail: read('INCIDENT_NOTIFY_EMAIL'),
  accessDbPath: codeListPath(),
  stripeSecretKey: read('STRIPE_SECRET_KEY'),
  stripeWebhookSecret: read('STRIPE_WEBHOOK_SECRET'),
  stripePriceId: read('STRIPE_PRICE_ID'),
}

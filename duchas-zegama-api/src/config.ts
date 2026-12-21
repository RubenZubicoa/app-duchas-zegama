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

const localOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173']
export const productionFrontOrigin = 'https://duchas-zegama-front.vercel.app'

function configuredOrigins() {
  return read('CORS_ORIGIN')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean)
}

export function isAllowedOrigin(origin: string) {
  if ([...localOrigins, productionFrontOrigin, ...configuredOrigins()].includes(origin)) return true
  try {
    const url = new URL(origin)
    return (
      url.protocol === 'https:' &&
      url.hostname.endsWith('.vercel.app') &&
      url.hostname.startsWith('duchas-zegama-front')
    )
  } catch {
    return false
  }
}

function publicFrontUrl() {
  const configured = (read('FRONTEND_URL') || read('CORS_ORIGIN')).replace(/\/+$/, '')
  const isLocal = !configured || configured.startsWith('http://localhost') || configured.startsWith('http://127.0.0.1')
  if (process.env.VERCEL && isLocal) return productionFrontOrigin
  return configured || localOrigins[0]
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
  frontendUrl: publicFrontUrl(),
  incidentNotifyEmail: read('INCIDENT_NOTIFY_EMAIL'),
  accessDbPath: codeListPath(),
  stripeSecretKey: read('STRIPE_SECRET_KEY'),
  stripeWebhookSecret: read('STRIPE_WEBHOOK_SECRET'),
  stripePriceId: read('STRIPE_PRICE_ID'),
}

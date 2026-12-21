import dotenv from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

dotenv.config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env'),
})

function required(name: string) {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}.`)
  }
  return value
}

const port = Number(process.env.PORT)
if (!Number.isInteger(port) || port <= 0) {
  throw new Error('PORT debe ser un número entero mayor que 0.')
}

export const config = {
  port,
  jwtSecret: required('JWT_SECRET'),
  mongoUri: required('MONGO_URI'),
  mongoDbName: required('MONGO_DB_NAME'),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  frontendUrl: (process.env.FRONTEND_URL ?? process.env.CORS_ORIGIN ?? 'http://localhost:5173').replace(
    /\/+$/,
    '',
  ),
  incidentNotifyEmail: required('INCIDENT_NOTIFY_EMAIL'),
  accessDbPath:
    process.env.ACCESS_DB_PATH?.trim() ||
    resolve(dirname(fileURLToPath(import.meta.url)), '../data/codigos.json'),
  stripeSecretKey: required('STRIPE_SECRET_KEY'),
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? '',
  stripePriceId: required('STRIPE_PRICE_ID'),
}

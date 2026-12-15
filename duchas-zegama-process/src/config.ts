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

const apiWsUrl = required('API_WS_URL')
if (!apiWsUrl.startsWith('ws://') && !apiWsUrl.startsWith('wss://')) {
  throw new Error('API_WS_URL debe empezar por ws:// o wss://.')
}

export const config = {
  port,
  accessDbPath: resolve(process.cwd(), required('ACCESS_DB_PATH')),
  apiWsUrl,
  processToken: required('PROCESS_TOKEN'),
}

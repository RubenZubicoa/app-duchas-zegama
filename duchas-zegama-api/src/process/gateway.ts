import { randomUUID } from 'node:crypto'
import type { Server } from 'node:http'
import { WebSocketServer, WebSocket } from 'ws'
import { config } from '../config.js'

type Pending = {
  resolve: (code: string) => void
  reject: (error: Error) => void
  timer: NodeJS.Timeout
}

const REQUEST_TIMEOUT_MS = 8000

let socket: WebSocket | null = null
const pending = new Map<string, Pending>()

export class ProcessUnavailableError extends Error {
  constructor(message = 'El polideportivo no está conectado. Inténtalo de nuevo en unos minutos.') {
    super(message)
    this.name = 'ProcessUnavailableError'
  }
}

export class NoEntryCodeError extends Error {
  constructor() {
    super('No quedan códigos de entrada disponibles.')
    this.name = 'NoEntryCodeError'
  }
}

export class CodeReadError extends Error {
  constructor() {
    super('No se ha podido leer la base de códigos del polideportivo.')
    this.name = 'CodeReadError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function settle(requestId: string, done: (job: Pending) => void) {
  const job = pending.get(requestId)
  if (!job) return
  clearTimeout(job.timer)
  pending.delete(requestId)
  done(job)
}

function rejectAll(error: Error) {
  for (const requestId of pending.keys()) {
    settle(requestId, (job) => job.reject(error))
  }
}

function handleMessage(raw: string) {
  let message: unknown
  try {
    message = JSON.parse(raw)
  } catch {
    return
  }
  if (!isRecord(message) || typeof message.requestId !== 'string') return

  if (message.type === 'code' && typeof message.code === 'string' && message.code.trim()) {
    const code = message.code.trim()
    settle(message.requestId, (job) => job.resolve(code))
    return
  }
  if (message.type === 'code-unavailable') {
    settle(message.requestId, (job) => job.reject(new NoEntryCodeError()))
    return
  }
  if (message.type === 'code-error') {
    settle(message.requestId, (job) => job.reject(new CodeReadError()))
  }
}

export function attachProcessGateway(server: Server) {
  const wss = new WebSocketServer({ server, path: '/process' })

  wss.on('connection', (client, request) => {
    const token = request.headers['x-process-token']
    if (token !== config.processToken) {
      client.close(4001, 'No autorizado')
      return
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.close(4000, 'Reemplazado por otra conexión')
    }

    socket = client
    console.log('Proceso del polideportivo conectado.')

    client.on('message', (data) => {
      handleMessage(data.toString())
    })

    client.on('close', () => {
      if (socket !== client) return
      socket = null
      console.log('Proceso del polideportivo desconectado.')
      rejectAll(new ProcessUnavailableError())
    })
  })
}

export function requestEntryCode(): Promise<string> {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    return Promise.reject(new ProcessUnavailableError())
  }

  const requestId = randomUUID()
  const current = socket

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      settle(requestId, (job) => {
        job.reject(new ProcessUnavailableError('El polideportivo no ha respondido a tiempo.'))
      })
    }, REQUEST_TIMEOUT_MS)

    pending.set(requestId, { resolve, reject, timer })

    try {
      current.send(JSON.stringify({ type: 'request-code', requestId }))
    } catch {
      settle(requestId, (job) => job.reject(new ProcessUnavailableError()))
    }
  })
}

import WebSocket from 'ws'
import { AccessReadError, takeNextCode } from '../access/codes.js'
import { config } from '../config.js'

let socket: WebSocket | null = null
let connected = false
let reconnectTimer: NodeJS.Timeout | null = null

export function isApiConnected() {
  return connected
}

function send(message: { type: string; requestId: string; code?: string }) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return
  socket.send(JSON.stringify(message))
}

async function onMessage(raw: string) {
  let message: unknown
  try {
    message = JSON.parse(raw)
  } catch {
    return
  }
  if (typeof message !== 'object' || message === null) return
  if (!('type' in message) || message.type !== 'request-code') return
  if (!('requestId' in message) || typeof message.requestId !== 'string') return

  const requestId = message.requestId
  try {
    const code = await takeNextCode()
    if (!code) {
      send({ type: 'code-unavailable', requestId })
      return
    }
    send({ type: 'code', requestId, code })
  } catch (error) {
    const detail = error instanceof AccessReadError ? error.message : 'Error desconocido'
    console.error(detail)
    send({ type: 'code-error', requestId })
  }
}

function scheduleReconnect() {
  if (reconnectTimer) return
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null
    connect()
  }, 3000)
}

function connect() {
  const client = new WebSocket(config.apiWsUrl, {
    headers: { 'x-process-token': config.processToken },
  })
  socket = client

  client.on('open', () => {
    connected = true
    console.log('Conectado a la API por WebSocket.')
  })

  client.on('message', (data) => {
    void onMessage(data.toString())
  })

  client.on('close', () => {
    if (socket !== client) return
    connected = false
    socket = null
    console.log('WebSocket cerrado. Reintentando en 3 s.')
    scheduleReconnect()
  })

  client.on('error', (error) => {
    console.error(`Error de WebSocket: ${error.message}`)
  })
}

export function startApiSocket() {
  connect()
}

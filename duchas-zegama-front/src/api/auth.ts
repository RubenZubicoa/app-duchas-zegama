import { apiFetch } from './http'

export type SessionUser = {
  id: string
  name: string
  email: string
}

export type Session = {
  token: string
  user: SessionUser
}

const TOKEN_KEY = 'duchas-token'

export function saveSession(session: Session) {
  sessionStorage.setItem(TOKEN_KEY, session.token)
}

export function authHeader(): HeadersInit {
  const token = sessionStorage.getItem(TOKEN_KEY)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function loginAccount(input: { email: string; password: string }): Promise<Session> {
  let response: Response
  try {
    response = await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
  } catch {
    throw new Error('No se ha podido conectar con el servidor.')
  }

  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : 'No se pudo iniciar sesión.'
    throw new Error(message)
  }

  return body as Session
}

export async function registerAccount(input: {
  name: string
  email: string
  password: string
}): Promise<Session> {
  let response: Response
  try {
    response = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
  } catch {
    throw new Error('No se ha podido conectar con el servidor.')
  }

  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : 'No se pudo crear la cuenta.'
    throw new Error(message)
  }

  return body as Session
}

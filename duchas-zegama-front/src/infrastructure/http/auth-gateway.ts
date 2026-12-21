import i18n from '../../i18n'
import type { AuthPort } from '../../domain/ports'
import type { Session } from '../../domain/session'
import { apiFetch } from './client'

async function readSession(response: Response, fallback: string): Promise<Session> {
  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : fallback
    throw new Error(message)
  }
  return body as Session
}

export function createHttpAuth(): AuthPort {
  return {
    async login(input) {
      const response = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      return readSession(response, i18n.t('errors.login'))
    },
    async register(input) {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      return readSession(response, i18n.t('errors.register'))
    },
  }
}

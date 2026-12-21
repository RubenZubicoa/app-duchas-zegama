import i18n from '../../i18n'

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim()
const API_URL = (configuredApiUrl || 'http://localhost:3000').replace(/\/+$/, '')

export function apiUrl(path: string) {
  return `${API_URL}${path}`
}

export async function apiFetch(path: string, init?: RequestInit) {
  try {
    return await fetch(apiUrl(path), init)
  } catch {
    throw new Error(i18n.t('errors.network'))
  }
}

export async function errorMessage(response: Response, fallback: string) {
  const body: unknown = await response.json().catch(() => null)
  if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
    return body.error
  }
  return fallback
}

export function bearer(token: string | null): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

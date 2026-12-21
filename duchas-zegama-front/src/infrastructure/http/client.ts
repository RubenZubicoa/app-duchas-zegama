import i18n from '../../i18n'

const productionApiUrl = 'https://duchas-zegama-api.vercel.app'
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
const staleApiUrls = new Set([
  'https://app-duchas-zegama.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
])

const API_URL =
  import.meta.env.PROD && (!configuredApiUrl || staleApiUrls.has(configuredApiUrl))
    ? productionApiUrl
    : configuredApiUrl || 'http://localhost:3000'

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

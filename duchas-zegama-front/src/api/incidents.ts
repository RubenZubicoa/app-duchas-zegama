import type { Incident } from '../shower/types'
import { authHeader } from './auth'
import { apiFetch } from './http'

async function errorMessage(response: Response, fallback: string) {
  const body: unknown = await response.json().catch(() => null)
  if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
    return body.error
  }
  return fallback
}

export async function listIncidents(): Promise<Incident[]> {
  let response: Response
  try {
    response = await apiFetch('/api/incidents', { headers: authHeader() })
  } catch {
    throw new Error('No se ha podido conectar con el servidor.')
  }
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'No se pudieron cargar las incidencias.'))
  }
  return response.json() as Promise<Incident[]>
}

export async function reportIncident(text: string): Promise<Incident> {
  let response: Response
  try {
    response = await apiFetch('/api/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ text }),
    })
  } catch {
    throw new Error('No se ha podido conectar con el servidor.')
  }
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'No se pudo enviar el aviso.'))
  }
  return response.json() as Promise<Incident>
}

import type { Ticket } from '../shower/types'
import { authHeader } from './auth'
import { apiFetch } from './http'

async function errorMessage(response: Response, fallback: string) {
  const body: unknown = await response.json().catch(() => null)
  if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
    return body.error
  }
  return fallback
}

export async function listTickets(): Promise<Ticket[]> {
  let response: Response
  try {
    response = await apiFetch('/api/tickets', { headers: authHeader() })
  } catch {
    throw new Error('No se ha podido conectar con el servidor.')
  }
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'No se pudieron cargar los tickets.'))
  }
  return response.json() as Promise<Ticket[]>
}

export async function buyTicket(): Promise<Ticket> {
  let response: Response
  try {
    response = await apiFetch('/api/tickets', {
      method: 'POST',
      headers: authHeader(),
    })
  } catch {
    throw new Error('No se ha podido conectar con el servidor.')
  }
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'No se pudo comprar el ticket.'))
  }
  return response.json() as Promise<Ticket>
}

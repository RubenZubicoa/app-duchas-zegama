import type { SessionPort, TicketPort } from '../../domain/ports'
import type { Ticket } from '../../domain/ticket'
import { apiFetch, bearer, errorMessage } from './client'

export function createHttpTickets(session: SessionPort): TicketPort {
  return {
    async list() {
      const response = await apiFetch('/api/tickets', { headers: bearer(session.token()) })
      if (!response.ok) {
        throw new Error(await errorMessage(response, 'No se pudieron cargar los tickets.'))
      }
      return response.json() as Promise<Ticket[]>
    },
    async buy() {
      const response = await apiFetch('/api/tickets', {
        method: 'POST',
        headers: bearer(session.token()),
      })
      if (!response.ok) {
        throw new Error(await errorMessage(response, 'No se pudo comprar el ticket.'))
      }
      return response.json() as Promise<Ticket>
    },
  }
}

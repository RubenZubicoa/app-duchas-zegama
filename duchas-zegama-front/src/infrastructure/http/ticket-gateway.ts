import i18n from '../../i18n'
import type { SessionPort, TicketPort } from '../../domain/ports'
import type { Ticket } from '../../domain/ticket'
import { apiFetch, bearer, errorMessage } from './client'

export function createHttpTickets(session: SessionPort): TicketPort {
  return {
    async list() {
      const response = await apiFetch('/api/tickets', { headers: bearer(session.token()) })
      if (!response.ok) {
        throw new Error(await errorMessage(response, i18n.t('errors.tickets')))
      }
      return response.json() as Promise<Ticket[]>
    },
    async buy(useDate) {
      const response = await apiFetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...bearer(session.token()),
        },
        body: JSON.stringify({ useDate }),
      })
      if (!response.ok) {
        throw new Error(await errorMessage(response, i18n.t('errors.buy')))
      }
      return response.json() as Promise<Ticket>
    },
  }
}

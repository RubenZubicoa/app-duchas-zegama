import type { PaymentPort, SessionPort } from '../../domain/ports'
import { apiFetch, bearer, errorMessage } from './client'

export function createHttpPayments(session: SessionPort): PaymentPort {
  return {
    async createCheckout() {
      const response = await apiFetch('/api/payments/checkout', {
        method: 'POST',
        headers: bearer(session.token()),
      })
      if (!response.ok) {
        throw new Error(await errorMessage(response, 'No se pudo iniciar el pago.'))
      }
      return response.json() as Promise<{ url: string; sessionId: string }>
    },
  }
}

import type { Incident } from '../../domain/incident'
import type { IncidentPort, SessionPort } from '../../domain/ports'
import { apiFetch, bearer, errorMessage } from './client'

export function createHttpIncidents(session: SessionPort): IncidentPort {
  return {
    async list() {
      const response = await apiFetch('/api/incidents', { headers: bearer(session.token()) })
      if (!response.ok) {
        throw new Error(await errorMessage(response, 'No se pudieron cargar las incidencias.'))
      }
      return response.json() as Promise<Incident[]>
    },
    async report(text) {
      const response = await apiFetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...bearer(session.token()) },
        body: JSON.stringify({ text }),
      })
      if (!response.ok) {
        throw new Error(await errorMessage(response, 'No se pudo enviar el aviso.'))
      }
      return response.json() as Promise<Incident>
    },
  }
}

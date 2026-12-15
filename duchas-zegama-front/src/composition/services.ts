import { signIn, signUp } from '../application/auth'
import { loadIncidents, sendIncident } from '../application/incidents'
import { loadTickets, purchaseTicket } from '../application/tickets'
import type { Incident } from '../domain/incident'
import type { LoginInput, RegisterInput, Session } from '../domain/session'
import type { Ticket } from '../domain/ticket'
import { createRequestActivity, type RequestActivity } from '../infrastructure/activity/request-activity'
import { createHttpAuth } from '../infrastructure/http/auth-gateway'
import { createHttpIncidents } from '../infrastructure/http/incident-gateway'
import { createHttpTickets } from '../infrastructure/http/ticket-gateway'
import { createBrowserSession } from '../infrastructure/session/browser-session'

export type AppServices = {
  activity: RequestActivity
  login: (input: LoginInput) => Promise<Session>
  register: (input: RegisterInput) => Promise<Session>
  listTickets: () => Promise<Ticket[]>
  buyTicket: () => Promise<Ticket>
  listIncidents: () => Promise<Incident[]>
  reportIncident: (text: string) => Promise<Incident>
}

export function createAppServices(): AppServices {
  const activity = createRequestActivity()
  const session = createBrowserSession()
  const auth = createHttpAuth()
  const tickets = createHttpTickets(session)
  const incidents = createHttpIncidents(session)

  return {
    activity,
    login: (input) => signIn(input, auth, session, activity),
    register: (input) => signUp(input, auth, session, activity),
    listTickets: () => loadTickets(tickets, activity),
    buyTicket: () => purchaseTicket(tickets, activity),
    listIncidents: () => loadIncidents(incidents, activity),
    reportIncident: (text) => sendIncident(text, incidents, activity),
  }
}

export const appServices = createAppServices()

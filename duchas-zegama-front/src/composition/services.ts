import { signIn, signUp } from '../application/auth'
import { loadIncidents, sendIncident } from '../application/incidents'
import { confirmPayment, startCheckout } from '../application/payments'
import { loadTickets, purchaseTicket } from '../application/tickets'
import type { Incident } from '../domain/incident'
import type { LoginInput, RegisterInput, Session } from '../domain/session'
import type { Ticket } from '../domain/ticket'
import { createRequestActivity, type RequestActivity } from '../infrastructure/activity/request-activity'
import { createHttpAuth } from '../infrastructure/http/auth-gateway'
import { createHttpIncidents } from '../infrastructure/http/incident-gateway'
import { createHttpPayments } from '../infrastructure/http/payment-gateway'
import { createHttpTickets } from '../infrastructure/http/ticket-gateway'
import { paymentsEnabled } from '../infrastructure/config'
import { createBrowserSession } from '../infrastructure/session/browser-session'

export type AppServices = {
  activity: RequestActivity
  login: (input: LoginInput) => Promise<Session>
  register: (input: RegisterInput) => Promise<Session>
  hasSession: () => boolean
  logout: () => void
  paymentsEnabled: boolean
  listTickets: () => Promise<Ticket[]>
  buyTicket: (useDate: string) => Promise<Ticket>
  startPayment: (useDate: string) => Promise<{ url: string; sessionId: string }>
  confirmPayment: (sessionId: string) => Promise<Ticket>
  listIncidents: () => Promise<Incident[]>
  reportIncident: (text: string) => Promise<Incident>
}

export function createAppServices(): AppServices {
  const activity = createRequestActivity()
  const session = createBrowserSession()
  const auth = createHttpAuth()
  const tickets = createHttpTickets(session)
  const payments = createHttpPayments(session)
  const incidents = createHttpIncidents(session)

  return {
    activity,
    login: (input) => signIn(input, auth, session, activity),
    register: (input) => signUp(input, auth, session, activity),
    hasSession: () => Boolean(session.token()),
    logout: () => session.clear(),
    paymentsEnabled,
    listTickets: () => loadTickets(tickets, activity),
    buyTicket: (useDate) => purchaseTicket(tickets, activity, useDate),
    startPayment: (useDate) => startCheckout(payments, activity, useDate),
    confirmPayment: (sessionId) => confirmPayment(sessionId, payments, activity),
    listIncidents: () => loadIncidents(incidents, activity),
    reportIncident: (text) => sendIncident(text, incidents, activity),
  }
}

export const appServices = createAppServices()

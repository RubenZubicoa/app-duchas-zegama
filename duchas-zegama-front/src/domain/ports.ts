import type { Incident } from './incident'
import type { LoginInput, RegisterInput, Session } from './session'
import type { Ticket } from './ticket'

export type ActivityPort = {
  begin(): void
  end(): void
}

export type SessionPort = {
  save(session: Session, remember?: boolean): void
  token(): string | null
  clear(): void
}

export type AuthPort = {
  login(input: LoginInput): Promise<Session>
  register(input: RegisterInput): Promise<Session>
}

export type TicketPort = {
  list(): Promise<Ticket[]>
  buy(useDate: string): Promise<Ticket>
}

export type CheckoutSession = {
  url: string
  sessionId: string
}

export type PaymentPort = {
  createCheckout(useDate: string): Promise<CheckoutSession>
  confirm(sessionId: string): Promise<Ticket>
}

export type IncidentPort = {
  list(): Promise<Incident[]>
  report(text: string): Promise<Incident>
}

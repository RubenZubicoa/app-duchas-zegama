import type { ActivityPort, TicketPort } from '../domain/ports'
import type { Ticket } from '../domain/ticket'
import { track } from './track'

export function loadTickets(tickets: TicketPort, activity: ActivityPort): Promise<Ticket[]> {
  return track(activity, () => tickets.list())
}

export function purchaseTicket(
  tickets: TicketPort,
  activity: ActivityPort,
  useDate: string,
): Promise<Ticket> {
  return track(activity, () => tickets.buy(useDate))
}

import { randomUUID } from 'node:crypto'
import type { Ticket } from '../types/ticket.js'

type StoredTicket = Ticket & { userId: string }

const tickets: StoredTicket[] = []

function createCode() {
  const taken = new Set(tickets.map((ticket) => ticket.code))
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const number = 1000 + Math.floor(Math.random() * 9000)
    const code = `ZG-${number}`
    if (!taken.has(code)) return code
  }
  return `ZG-${randomUUID().slice(0, 8).toUpperCase()}`
}

function toTicket(ticket: StoredTicket): Ticket {
  return { id: ticket.id, code: ticket.code, boughtAt: ticket.boughtAt }
}

export function buyTicket(userId: string): Ticket {
  const ticket: StoredTicket = {
    id: randomUUID(),
    userId,
    code: createCode(),
    boughtAt: new Date().toISOString(),
  }
  tickets.unshift(ticket)
  return toTicket(ticket)
}

export function listTickets(userId: string): Ticket[] {
  return tickets.filter((ticket) => ticket.userId === userId).map(toTicket)
}

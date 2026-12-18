import { randomUUID } from 'node:crypto'
import { ticketsCollection, type TicketEntity } from '../entities/ticket.entity.js'
import type { Ticket } from '../types/ticket.js'

function toTicket(ticket: TicketEntity): Ticket {
  return { id: ticket._id, code: ticket.code, boughtAt: ticket.boughtAt }
}

export async function ensureTicketIndexes() {
  await ticketsCollection().createIndex({ userId: 1, boughtAt: -1 })
  await ticketsCollection().createIndex(
    { stripeCheckoutSessionId: 1 },
    { unique: true, sparse: true },
  )
}

export async function buyTicket(
  userId: string,
  code: string,
  stripeCheckoutSessionId?: string,
): Promise<Ticket> {
  const now = new Date().toISOString()
  const ticket: TicketEntity = {
    _id: randomUUID(),
    userId,
    code,
    boughtAt: now,
    createAt: now,
    updateAt: now,
    isDeleted: false,
  }
  if (stripeCheckoutSessionId) {
    ticket.stripeCheckoutSessionId = stripeCheckoutSessionId
  }
  await ticketsCollection().insertOne(ticket)
  return toTicket(ticket)
}

export async function findTicketByCheckoutSession(sessionId: string): Promise<Ticket | null> {
  const ticket = await ticketsCollection().findOne({
    stripeCheckoutSessionId: sessionId,
    isDeleted: false,
  })
  return ticket ? toTicket(ticket) : null
}

export async function listTickets(userId: string): Promise<Ticket[]> {
  const tickets = await ticketsCollection()
    .find({ userId, isDeleted: false })
    .sort({ boughtAt: -1 })
    .toArray()
  return tickets.map(toTicket)
}

import type { Collection } from 'mongodb'
import { database } from '../db/database.js'

export const TICKETS_COLLECTION = 'tickets'

export type TicketEntity = {
  _id: string
  userId: string
  code: string
  boughtAt: string
  stripeCheckoutSessionId?: string
  createAt: string
  updateAt: string
  isDeleted: boolean
}

export function ticketsCollection(): Collection<TicketEntity> {
  return database.collection<TicketEntity>(TICKETS_COLLECTION)
}

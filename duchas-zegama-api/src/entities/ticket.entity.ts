import type { Collection } from 'mongodb'
import { getDatabase } from '../db/database.js'

export const TICKETS_COLLECTION = 'tickets'

export type TicketEntity = {
  _id: string
  userId: string
  code: string
  boughtAt: string
  useDate?: string
  stripeCheckoutSessionId?: string
  createAt: string
  updateAt: string
  isDeleted: boolean
}

export function ticketsCollection(): Collection<TicketEntity> {
  return getDatabase().collection<TicketEntity>(TICKETS_COLLECTION)
}

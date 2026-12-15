import type { Collection } from 'mongodb'
import { database } from '../db/database.js'

export const INCIDENTS_COLLECTION = 'incidents'

export type IncidentEntity = {
  _id: string
  userId: string
  text: string
  reportedAt: string
  createAt: string
  updateAt: string
  isDeleted: boolean
}

export function incidentsCollection(): Collection<IncidentEntity> {
  return database.collection<IncidentEntity>(INCIDENTS_COLLECTION)
}

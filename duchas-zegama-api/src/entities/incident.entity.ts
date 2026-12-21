import type { Collection } from 'mongodb'
import { getDatabase } from '../db/database.js'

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
  return getDatabase().collection<IncidentEntity>(INCIDENTS_COLLECTION)
}

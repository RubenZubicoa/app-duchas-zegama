import { randomUUID } from 'node:crypto'
import { incidentsCollection, type IncidentEntity } from '../entities/incident.entity.js'
import type { Incident } from '../types/incident.js'

function toIncident(incident: IncidentEntity): Incident {
  return { id: incident._id, text: incident.text, reportedAt: incident.reportedAt }
}

export async function ensureIncidentIndexes() {
  await incidentsCollection().createIndex({ userId: 1, reportedAt: -1 })
}

export async function reportIncident(userId: string, text: string): Promise<Incident> {
  const now = new Date().toISOString()
  const incident: IncidentEntity = {
    _id: randomUUID(),
    userId,
    text,
    reportedAt: now,
    createAt: now,
    updateAt: now,
    isDeleted: false,
  }
  await incidentsCollection().insertOne(incident)
  return toIncident(incident)
}

export async function listIncidents(userId: string): Promise<Incident[]> {
  const incidents = await incidentsCollection()
    .find({ userId, isDeleted: false })
    .sort({ reportedAt: -1 })
    .toArray()
  return incidents.map(toIncident)
}

import { randomUUID } from 'node:crypto'
import { incidentsCollection, type IncidentEntity } from '../entities/incident.entity.js'
import type { Incident } from '../types/incident.js'

const DAILY_LIMIT = 2
const TIME_ZONE = 'Europe/Madrid'

export class DailyIncidentLimitError extends Error {
  constructor() {
    super('Solo puedes registrar dos incidencias al día.')
    this.name = 'DailyIncidentLimitError'
  }
}

function toIncident(incident: IncidentEntity): Incident {
  return { id: incident._id, text: incident.text, reportedAt: incident.reportedAt }
}

function calendarDay(date: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function nextCalendarDay(ymd: string) {
  const [year, month, day] = ymd.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, day + 1))
  const monthText = String(next.getUTCMonth() + 1).padStart(2, '0')
  const dayText = String(next.getUTCDate()).padStart(2, '0')
  return `${next.getUTCFullYear()}-${monthText}-${dayText}`
}

function zoneOffsetMs(date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date)
  const value = Object.fromEntries(
    parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]),
  )
  const hour = Number(value.hour) % 24
  const asUtc = Date.UTC(
    Number(value.year),
    Number(value.month) - 1,
    Number(value.day),
    hour,
    Number(value.minute),
    Number(value.second),
  )
  return asUtc - date.getTime()
}

function startOfLocalDay(ymd: string) {
  const guess = new Date(`${ymd}T00:00:00.000Z`)
  return new Date(guess.getTime() - zoneOffsetMs(guess))
}

function todayRange(now = new Date()) {
  const today = calendarDay(now)
  return {
    from: startOfLocalDay(today).toISOString(),
    until: startOfLocalDay(nextCalendarDay(today)).toISOString(),
  }
}

export async function ensureIncidentIndexes() {
  await incidentsCollection().createIndex({ userId: 1, reportedAt: -1 })
}

export async function reportIncident(userId: string, text: string): Promise<Incident> {
  const { from, until } = todayRange()
  const sentToday = await incidentsCollection().countDocuments({
    userId,
    isDeleted: false,
    reportedAt: { $gte: from, $lt: until },
  })
  if (sentToday >= DAILY_LIMIT) throw new DailyIncidentLimitError()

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

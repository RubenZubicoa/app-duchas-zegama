import { randomUUID } from 'node:crypto'
import { allocateCode, withCodeLock } from '../access/codes.js'
import { ticketsCollection, type TicketEntity } from '../entities/ticket.entity.js'
import type { Ticket } from '../types/ticket.js'

const TIME_ZONE = 'Europe/Madrid'

export class DailyCodeLimitError extends Error {
  constructor() {
    super('Ya has solicitado un código para esa fecha.')
    this.name = 'DailyCodeLimitError'
  }
}

export class InvalidUseDateError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidUseDateError'
  }
}

function toTicket(ticket: TicketEntity): Ticket {
  return {
    id: ticket._id,
    code: ticket.code,
    boughtAt: ticket.boughtAt,
    useDate: ticket.useDate || calendarDay(new Date(ticket.boughtAt)),
  }
}

export function readUseDate(value: unknown) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new InvalidUseDateError('Indica la fecha en la que quieres usar el código.')
  }
  const [year, month, day] = text.split('-').map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new InvalidUseDateError('La fecha de uso no es válida.')
  }
  if (text < calendarDay(new Date())) {
    throw new InvalidUseDateError('La fecha de uso no puede ser anterior a hoy.')
  }
  return text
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

function rangeFor(ymd: string) {
  return {
    from: startOfLocalDay(ymd).toISOString(),
    until: startOfLocalDay(nextCalendarDay(ymd)).toISOString(),
  }
}

export async function hasTicketOnDate(userId: string, useDate: string) {
  const dated = await ticketsCollection().findOne({
    userId,
    isDeleted: false,
    useDate,
  })
  if (dated) return true

  const { from, until } = rangeFor(useDate)
  const legacy = await ticketsCollection().findOne({
    userId,
    isDeleted: false,
    useDate: { $exists: false },
    boughtAt: { $gte: from, $lt: until },
  })
  return Boolean(legacy)
}

export async function assertCanRequestCode(userId: string, useDate: string) {
  if (await hasTicketOnDate(userId, useDate)) throw new DailyCodeLimitError()
}

export async function ensureTicketIndexes() {
  await ticketsCollection().createIndex({ userId: 1, boughtAt: -1 })
  await ticketsCollection().createIndex(
    { stripeCheckoutSessionId: 1 },
    { unique: true, sparse: true },
  )
}

export async function issueTicket(
  userId: string,
  useDate: string,
  stripeCheckoutSessionId?: string,
): Promise<Ticket> {
  if (stripeCheckoutSessionId) {
    const existing = await findTicketByCheckoutSession(stripeCheckoutSessionId)
    if (existing) return existing
  }

  return withCodeLock(async () => {
    if (stripeCheckoutSessionId) {
      const existing = await findTicketByCheckoutSession(stripeCheckoutSessionId)
      if (existing) return existing
    }
    await assertCanRequestCode(userId, useDate)
    const code = await allocateCode()
    return buyTicket(userId, code, useDate, stripeCheckoutSessionId)
  })
}

export async function buyTicket(
  userId: string,
  code: string,
  useDate: string,
  stripeCheckoutSessionId?: string,
): Promise<Ticket> {
  const now = new Date().toISOString()
  const ticket: TicketEntity = {
    _id: randomUUID(),
    userId,
    code,
    boughtAt: now,
    useDate,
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

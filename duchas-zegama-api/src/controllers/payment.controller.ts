import { randomBytes } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import Stripe from 'stripe'
import { config } from '../config.js'
import { errorFields, logger } from '../libs/logger.js'
import { getStripe } from '../libs/stripe.js'
import { currentUserId } from '../middleware/auth.js'
import { findUser } from '../models/user.model.js'
import { CodeReadError } from '../access/codes.js'
import {
  assertCanRequestCode,
  DailyCodeLimitError,
  findTicketByCheckoutSession,
  InvalidUseDateError,
  issueTicket,
  readUseDate,
} from '../models/ticket.model.js'
import { readString } from '../utils/parse.js'

const SESSION_ID = /^cs_[A-Za-z0-9_]+$/

function integrationIdentifier() {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'
  const bytes = randomBytes(8)
  let suffix = ''
  for (const byte of bytes) suffix += alphabet[byte % alphabet.length]
  return `duchas-ticket-${suffix}`
}

function sessionUserId(session: Stripe.Checkout.Session) {
  return session.metadata?.userId || session.client_reference_id || ''
}

function isDuplicateKeyError(error: unknown) {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: number }).code === 11000,
  )
}

function sendCodeError(res: Response, error: unknown) {
  if (error instanceof InvalidUseDateError) {
    res.status(400).json({ error: error.message })
    return true
  }
  if (error instanceof DailyCodeLimitError || error instanceof CodeReadError) {
    res.status(error instanceof DailyCodeLimitError ? 409 : 502).json({ error: error.message })
    return true
  }
  return false
}

async function fulfillCheckoutSession(session: Stripe.Checkout.Session, userId: string) {
  const sessionId = session.id
  const existing = await findTicketByCheckoutSession(sessionId)
  if (existing) return existing

  try {
    const useDate = readUseDate(session.metadata?.useDate)
    const ticket = await issueTicket(userId, useDate, sessionId)
    logger.info('Ticket entregado tras el pago', { sessionId, userId, ticketId: ticket.id })
    return ticket
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const ticket = await findTicketByCheckoutSession(sessionId)
      if (ticket) return ticket
    }
    throw error
  }
}

export async function createCheckout(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = currentUserId(res)
    const useDate = readUseDate(req.body?.useDate)
    await assertCanRequestCode(userId, useDate)
    const user = await findUser(userId)
    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price: config.stripePriceId, quantity: 1 }],
      success_url: `${config.frontendUrl}/?pago=ok&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${config.frontendUrl}/?pago=cancelado`,
      client_reference_id: userId,
      metadata: { userId, useDate },
      locale: 'es',
      branding_settings: { display_name: 'Duchas Zegama' },
      ...(user ? { customer_email: user.email } : {}),
      integration_identifier: integrationIdentifier(),
    })

    if (!session.url) {
      res.status(502).json({ error: 'Stripe no devolvió la URL de pago.' })
      return
    }

    logger.info('Sesión de pago creada', { sessionId: session.id, userId })
    res.status(201).json({ url: session.url, sessionId: session.id })
  } catch (error) {
    if (sendCodeError(res, error)) return
    if (error instanceof Stripe.errors.StripeError) {
      logger.error('Stripe no ha podido abrir la pasarela', errorFields(error))
      res.status(502).json({ error: 'No se ha podido abrir la pasarela de pago.' })
      return
    }
    next(error)
  }
}

export async function confirmCheckout(req: Request, res: Response, next: NextFunction) {
  try {
    const sessionId = readString(req.body?.sessionId)
    if (!SESSION_ID.test(sessionId)) {
      res.status(400).json({ error: 'La sesión de pago no es válida.' })
      return
    }

    let session: Stripe.Checkout.Session
    try {
      session = await getStripe().checkout.sessions.retrieve(sessionId)
    } catch (error) {
      if (error instanceof Stripe.errors.StripeError) {
        res.status(404).json({ error: 'No se ha encontrado el pago.' })
        return
      }
      throw error
    }

    const userId = currentUserId(res)
    if (sessionUserId(session) !== userId) {
      res.status(403).json({ error: 'Este pago no pertenece a tu cuenta.' })
      return
    }
    if (session.payment_status === 'unpaid') {
      res.status(409).json({ error: 'El pago todavía no está confirmado.' })
      return
    }

    const ticket = await fulfillCheckoutSession(session, userId)
    res.json(ticket)
  } catch (error) {
    if (sendCodeError(res, error)) return
    next(error)
  }
}

export async function webhook(req: Request, res: Response, next: NextFunction) {
  try {
    if (!config.stripeWebhookSecret) {
      logger.error('Webhook de Stripe recibido sin STRIPE_WEBHOOK_SECRET')
      res.status(503).json({ error: 'El webhook de Stripe no está configurado.' })
      return
    }

    const signature = req.header('stripe-signature')
    if (!signature) {
      res.status(400).json({ error: 'Falta la firma de Stripe.' })
      return
    }

    let event: Stripe.Event
    try {
      event = getStripe().webhooks.constructEvent(req.body, signature, config.stripeWebhookSecret)
    } catch (error) {
      logger.warn('Firma de webhook de Stripe rechazada', errorFields(error))
      res.status(400).json({ error: 'La firma del webhook no es válida.' })
      return
    }

    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object
      if (session.payment_status !== 'unpaid') {
        const userId = sessionUserId(session)
        if (!userId) {
          logger.error('Pago de Stripe sin usuario', { sessionId: session.id, eventType: event.type })
          res.status(400).json({ error: 'El pago no incluye el usuario.' })
          return
        }
        try {
          await fulfillCheckoutSession(session, userId)
        } catch (error) {
          if (sendCodeError(res, error)) return
          throw error
        }
      }
    } else if (event.type === 'checkout.session.async_payment_failed') {
      const session = event.data.object
      logger.warn('Pago asíncrono de Stripe fallido', { sessionId: session.id })
    }

    res.json({ received: true })
  } catch (error) {
    next(error)
  }
}

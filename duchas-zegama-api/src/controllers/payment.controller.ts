import { randomBytes } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { config } from '../config.js'
import { stripe } from '../libs/stripe.js'
import { currentUserId } from '../middleware/auth.js'
import { buyTicket, findTicketByCheckoutSession } from '../models/ticket.model.js'
import {
  CodeReadError,
  NoEntryCodeError,
  ProcessUnavailableError,
  requestEntryCode,
} from '../process/gateway.js'

function integrationIdentifier() {
  return `duchas-ticket-${randomBytes(4).toString('hex')}`
}

export async function createCheckout(_req: Request, res: Response, next: NextFunction) {
  try {
    const userId = currentUserId(res)
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price: config.stripePriceId, quantity: 1 }],
      success_url: `${config.frontendUrl}/?pago=ok`,
      cancel_url: `${config.frontendUrl}/?pago=cancelado`,
      client_reference_id: userId,
      metadata: { userId },
      integration_identifier: integrationIdentifier(),
    })

    if (!session.url) {
      res.status(502).json({ error: 'Stripe no devolvió la URL de pago.' })
      return
    }

    res.status(201).json({ url: session.url, sessionId: session.id })
  } catch (error) {
    next(error)
  }
}

function isDuplicateKeyError(error: unknown) {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: number }).code === 11000,
  )
}

async function fulfillCheckoutSession(sessionId: string, userId: string) {
  const existing = await findTicketByCheckoutSession(sessionId)
  if (existing) return existing

  const code = await requestEntryCode()
  try {
    return await buyTicket(userId, code, sessionId)
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const ticket = await findTicketByCheckoutSession(sessionId)
      if (ticket) return ticket
    }
    throw error
  }
}

export async function webhook(req: Request, res: Response, next: NextFunction) {
  try {
    const signature = req.header('stripe-signature')
    if (!signature) {
      res.status(400).json({ error: 'Falta la firma de Stripe.' })
      return
    }

    let event
    try {
      event = stripe.webhooks.constructEvent(req.body, signature, config.stripeWebhookSecret)
    } catch {
      res.status(400).json({ error: 'La firma del webhook no es válida.' })
      return
    }

    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object
      if (session.payment_status !== 'unpaid') {
        const userId = session.metadata?.userId ?? session.client_reference_id
        if (!userId) {
          res.status(400).json({ error: 'El pago no incluye el usuario.' })
          return
        }
        try {
          await fulfillCheckoutSession(session.id, userId)
        } catch (error) {
          if (
            error instanceof NoEntryCodeError ||
            error instanceof ProcessUnavailableError ||
            error instanceof CodeReadError
          ) {
            res.status(502).json({ error: error.message })
            return
          }
          throw error
        }
      }
    }

    res.json({ received: true })
  } catch (error) {
    next(error)
  }
}

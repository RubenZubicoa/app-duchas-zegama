import type { ActivityPort, CheckoutSession, PaymentPort } from '../domain/ports'
import type { Ticket } from '../domain/ticket'
import { track } from './track'

export function startCheckout(
  payments: PaymentPort,
  activity: ActivityPort,
  useDate: string,
): Promise<CheckoutSession> {
  return track(activity, () => payments.createCheckout(useDate))
}

export function confirmPayment(
  sessionId: string,
  payments: PaymentPort,
  activity: ActivityPort,
): Promise<Ticket> {
  return track(activity, () => payments.confirm(sessionId))
}

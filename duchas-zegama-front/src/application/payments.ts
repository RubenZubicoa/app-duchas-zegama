import type { ActivityPort, CheckoutSession, PaymentPort } from '../domain/ports'
import { track } from './track'

export function startCheckout(payments: PaymentPort, activity: ActivityPort): Promise<CheckoutSession> {
  return track(activity, () => payments.createCheckout())
}

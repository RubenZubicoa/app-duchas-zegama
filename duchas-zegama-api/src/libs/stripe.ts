import Stripe from 'stripe'
import { config } from '../config.js'

let client: Stripe | null = null

export function getStripe() {
  if (!client) {
    client = new Stripe(config.stripeSecretKey, {
      apiVersion: '2026-12-16.endive',
    })
  }
  return client
}

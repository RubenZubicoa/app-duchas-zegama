import Stripe from 'stripe'
import { config } from '../config.js'

export const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2026-12-16.endive',
})

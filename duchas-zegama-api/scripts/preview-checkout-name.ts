import { writeFileSync } from 'node:fs'
import dotenv from 'dotenv'
import Stripe from 'stripe'

dotenv.config()

const key = process.env.STRIPE_SECRET_KEY?.trim()
const price = process.env.STRIPE_PRICE_ID?.trim()
if (!key || !price) throw new Error('Faltan variables de Stripe.')

const stripe = new Stripe(key, { apiVersion: '2026-12-16.endive' })
const session = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{ price, quantity: 1 }],
  success_url: 'http://localhost:5173/?pago=ok&session_id={CHECKOUT_SESSION_ID}',
  cancel_url: 'http://localhost:5173/?pago=cancelado',
  locale: 'es',
  branding_settings: { display_name: 'Entorno de pruebas de Duchas Zegama' },
})

if (!session.url) throw new Error('Stripe no devolvió la URL.')
writeFileSync('preview-url.txt', session.url)
console.log(session.branding_settings?.display_name ?? '')

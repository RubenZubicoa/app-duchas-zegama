import dotenv from 'dotenv'
import Stripe from 'stripe'

dotenv.config()

const key = process.env.STRIPE_SECRET_KEY?.trim()
const price = process.env.STRIPE_PRICE_ID?.trim()
if (!key || !price) throw new Error('Faltan variables de Stripe.')

const stripe = new Stripe(key, { apiVersion: '2026-12-16.endive' })
const account = await stripe.accounts.retrieve()
const updated = await stripe.accounts.update(account.id, {
  business_profile: { name: 'Entorno de pruebas de Duchas Zegama' },
  settings: { dashboard: { display_name: 'Entorno de pruebas de Duchas Zegama' } },
})
console.log(
  JSON.stringify({
    businessName: updated.business_profile?.name ?? null,
    dashboardName: updated.settings?.dashboard?.display_name ?? null,
  }),
)


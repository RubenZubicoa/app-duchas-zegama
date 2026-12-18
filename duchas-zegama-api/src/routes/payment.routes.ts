import { Router } from 'express'
import { createCheckout } from '../controllers/payment.controller.js'
import { requireAuth } from '../middleware/auth.js'

export const paymentRouter = Router()

paymentRouter.use(requireAuth)
paymentRouter.post('/checkout', createCheckout)

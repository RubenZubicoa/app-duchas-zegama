import jwt from 'jsonwebtoken'
import { config } from '../config.js'

const EXPIRES_IN = '7d'

export function signUserToken(userId: string, remember = false) {
  if (remember) return jwt.sign({ sub: userId }, config.jwtSecret)
  return jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: EXPIRES_IN })
}

export function userIdFromToken(token: string) {
  try {
    const payload = jwt.verify(token, config.jwtSecret)
    if (typeof payload === 'string' || typeof payload.sub !== 'string') return null
    return payload.sub
  } catch {
    return null
  }
}

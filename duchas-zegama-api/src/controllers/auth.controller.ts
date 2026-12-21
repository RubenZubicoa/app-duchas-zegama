import type { NextFunction, Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import { findUser, loginUser, registerUser } from '../models/user.model.js'
import { readEmail, readString } from '../utils/parse.js'

export async function register(req: Request, res: Response, next: NextFunction) {
  const name = readString(req.body?.name)
  const email = readEmail(req.body?.email)
  const password = readString(req.body?.password)

  if (!name || !email || password.length < 6) {
    res.status(400).json({
      error: 'Indica nombre, un correo válido y una contraseña de al menos 6 caracteres.',
    })
    return
  }

  try {
    const session = await registerUser(name, email, password)
    if (!session) {
      res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' })
      return
    }

    res.status(201).json(session)
  } catch (error) {
    next(error)
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  const email = readEmail(req.body?.email)
  const password = readString(req.body?.password)

  if (!email || !password) {
    res.status(400).json({ error: 'Indica correo y contraseña.' })
    return
  }

  try {
    const session = await loginUser(email, password, req.body?.remember === true)
    if (!session) {
      res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
      return
    }

    res.json(session)
  } catch (error) {
    next(error)
  }
}

export async function me(_req: Request, res: Response, next: NextFunction) {
  try {
    const user = await findUser(currentUserId(res))
    if (!user) {
      res.status(401).json({ error: 'La sesión no es válida.' })
      return
    }
    res.json({ user })
  } catch (error) {
    next(error)
  }
}

import { randomUUID } from 'node:crypto'
import { usersCollection, type UserEntity } from '../entities/user.entity.js'
import { hashPassword, verifyPassword } from '../passwords.js'
import type { PublicUser, Session } from '../types/user.js'
import { signUserToken } from '../utils/jwt.js'

function toPublicUser(user: UserEntity): PublicUser {
  return { id: user._id, name: user.name, email: user.email }
}

function openSession(user: UserEntity, remember = false): Session {
  const userView = toPublicUser(user)
  return { token: signUserToken(userView.id, remember), user: userView }
}

function isDuplicateKey(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000
}

export async function ensureUserIndexes() {
  await usersCollection().createIndex({ email: 1 }, { unique: true })
}

export async function registerUser(name: string, email: string, password: string): Promise<Session | null> {
  const now = new Date().toISOString()
  const user: UserEntity = {
    _id: randomUUID(),
    name,
    email,
    passwordHash: await hashPassword(password),
    createAt: now,
    updateAt: now,
    isDeleted: false,
  }

  try {
    await usersCollection().insertOne(user)
  } catch (error) {
    if (isDuplicateKey(error)) return null
    throw error
  }

  return openSession(user)
}

export async function loginUser(
  email: string,
  password: string,
  remember = false,
): Promise<Session | null> {
  const user = await usersCollection().findOne({ email, isDeleted: false })
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return null
  }
  return openSession(user, remember)
}

export async function findUser(userId: string): Promise<PublicUser | null> {
  const user = await usersCollection().findOne({ _id: userId, isDeleted: false })
  return user ? toPublicUser(user) : null
}

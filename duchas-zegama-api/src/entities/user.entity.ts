import type { Collection } from 'mongodb'
import { database } from '../db/database.js'

export const USERS_COLLECTION = 'users'

export type UserEntity = {
  _id: string
  name: string
  email: string
  passwordHash: string
  createAt: string
  updateAt: string
  isDeleted: boolean
}

export function usersCollection(): Collection<UserEntity> {
  return database.collection<UserEntity>(USERS_COLLECTION)
}

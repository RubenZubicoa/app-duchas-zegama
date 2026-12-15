export type User = {
  id: string
  name: string
  email: string
  passwordHash: string
}

export type PublicUser = {
  id: string
  name: string
  email: string
}

export type Session = {
  token: string
  user: PublicUser
}

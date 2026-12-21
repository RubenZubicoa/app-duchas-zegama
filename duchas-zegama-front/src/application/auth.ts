import type { ActivityPort, AuthPort, SessionPort } from '../domain/ports'
import type { LoginInput, RegisterInput, Session } from '../domain/session'
import { track } from './track'

export function signIn(
  input: LoginInput,
  auth: AuthPort,
  session: SessionPort,
  activity: ActivityPort,
): Promise<Session> {
  return track(activity, async () => {
    const signed = await auth.login(input)
    session.save(signed, input.remember)
    return signed
  })
}

export function signUp(
  input: RegisterInput,
  auth: AuthPort,
  session: SessionPort,
  activity: ActivityPort,
): Promise<Session> {
  return track(activity, async () => {
    const signed = await auth.register(input)
    session.save(signed)
    return signed
  })
}

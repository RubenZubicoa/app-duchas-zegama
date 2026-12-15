import type { SessionPort } from '../../domain/ports'
import type { Session } from '../../domain/session'

const TOKEN_KEY = 'duchas-token'

export function createBrowserSession(): SessionPort {
  return {
    save(session: Session) {
      sessionStorage.setItem(TOKEN_KEY, session.token)
    },
    token() {
      return sessionStorage.getItem(TOKEN_KEY)
    },
  }
}

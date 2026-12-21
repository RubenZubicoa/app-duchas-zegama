import type { SessionPort } from '../../domain/ports'
import type { Session } from '../../domain/session'

const TOKEN_KEY = 'duchas-token'

function read(storage: Storage) {
  try {
    return storage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function write(storage: Storage, token: string) {
  storage.setItem(TOKEN_KEY, token)
}

function remove(storage: Storage) {
  try {
    storage.removeItem(TOKEN_KEY)
  } catch {
    /* el navegador puede bloquear el almacenamiento */
  }
}

export function createBrowserSession(): SessionPort {
  return {
    save(session: Session, remember = false) {
      if (remember) {
        write(localStorage, session.token)
        remove(sessionStorage)
        return
      }
      write(sessionStorage, session.token)
      remove(localStorage)
    },
    token() {
      return read(localStorage) ?? read(sessionStorage)
    },
    clear() {
      remove(localStorage)
      remove(sessionStorage)
    },
  }
}

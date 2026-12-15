import type { ActivityPort } from '../../domain/ports'

export type RequestActivity = ActivityPort & {
  isActive(): boolean
  subscribe(listener: (active: boolean) => void): () => void
}

export function createRequestActivity(): RequestActivity {
  let pending = 0
  const listeners = new Set<(active: boolean) => void>()

  function notify() {
    const active = pending > 0
    for (const listener of listeners) listener(active)
  }

  return {
    begin() {
      pending += 1
      notify()
    },
    end() {
      pending = Math.max(0, pending - 1)
      notify()
    },
    isActive() {
      return pending > 0
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

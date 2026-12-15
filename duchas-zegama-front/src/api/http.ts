const configuredApiUrl = import.meta.env.VITE_API_URL?.trim()
const API_URL = (configuredApiUrl || 'http://localhost:3000').replace(/\/+$/, '')

let pending = 0
const listeners = new Set<(active: boolean) => void>()

function notify() {
  const active = pending > 0
  for (const listener of listeners) listener(active)
}

export function isRequestPending() {
  return pending > 0
}

export function subscribeRequests(listener: (active: boolean) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export async function apiFetch(path: string, init?: RequestInit) {
  pending += 1
  notify()
  try {
    return await fetch(`${API_URL}${path}`, init)
  } finally {
    pending -= 1
    notify()
  }
}

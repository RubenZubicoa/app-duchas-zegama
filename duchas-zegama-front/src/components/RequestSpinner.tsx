import { useEffect, useState } from 'react'
import { isRequestPending, subscribeRequests } from '../api/http'

export function RequestSpinner() {
  const [visible, setVisible] = useState(isRequestPending)

  useEffect(() => subscribeRequests(setVisible), [])

  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40"
    >
      <span className="sr-only">Cargando</span>
      <span className="size-12 rounded-full border-4 border-foam border-t-clay motion-safe:animate-spin" />
    </div>
  )
}

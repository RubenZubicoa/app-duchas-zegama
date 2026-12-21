import { useEffect, useMemo, useState } from 'react'
import { AppLayout } from './components/AppLayout'
import { useAppServices } from './composition/useAppServices'
import { HomePage } from './pages/HomePage'
import { ShowerApp } from './shower/ShowerApp'
import type { PaymentReturnStatus } from './shower/types'

function readPaymentReturn(): { status: PaymentReturnStatus; sessionId: string | null } {
  const params = new URLSearchParams(window.location.search)
  const value = params.get('pago')
  const status = value === 'ok' || value === 'cancelado' ? value : null
  const sessionId = params.get('session_id')?.trim() || null
  return { status, sessionId }
}

function clearPaymentQuery() {
  const url = new URL(window.location.href)
  if (!url.searchParams.has('pago') && !url.searchParams.has('session_id')) return
  url.searchParams.delete('pago')
  url.searchParams.delete('session_id')
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}

export default function App() {
  const { hasSession } = useAppServices()
  const paymentReturn = useMemo(() => readPaymentReturn(), [])
  const [inside, setInside] = useState(() => Boolean(paymentReturn.status && hasSession()))

  useEffect(() => {
    if (paymentReturn.status) clearPaymentQuery()
  }, [paymentReturn.status])

  function leave() {
    setInside(false)
    window.scrollTo(0, 0)
  }

  function enter() {
    setInside(true)
    window.scrollTo(0, 0)
  }

  return (
    <AppLayout inside={inside} onLeave={leave}>
      {inside ? (
        <ShowerApp
          paymentReturn={paymentReturn.status}
          paymentSessionId={paymentReturn.sessionId}
        />
      ) : (
        <HomePage onEnter={enter} />
      )}
    </AppLayout>
  )
}

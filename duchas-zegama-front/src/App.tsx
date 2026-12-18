import { useEffect, useMemo, useState } from 'react'
import { AppLayout } from './components/AppLayout'
import { useAppServices } from './composition/useAppServices'
import { HomePage } from './pages/HomePage'
import type { PaymentReturnStatus } from './shower/PaymentPanel'
import { ShowerApp } from './shower/ShowerApp'
import type { ShowerSection } from './shower/types'

function readPaymentReturn(): PaymentReturnStatus {
  const value = new URLSearchParams(window.location.search).get('pago')
  if (value === 'ok' || value === 'cancelado') return value
  return null
}

function clearPaymentQuery() {
  const url = new URL(window.location.href)
  if (!url.searchParams.has('pago')) return
  url.searchParams.delete('pago')
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}

export default function App() {
  const { hasSession } = useAppServices()
  const paymentReturn = useMemo(() => readPaymentReturn(), [])
  const [inside, setInside] = useState(() => Boolean(paymentReturn && hasSession()))
  const [initialSection] = useState<ShowerSection>(() => (paymentReturn ? 'payment' : 'ticket'))

  useEffect(() => {
    if (paymentReturn) clearPaymentQuery()
  }, [paymentReturn])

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
        <ShowerApp initialSection={initialSection} paymentReturn={paymentReturn} />
      ) : (
        <HomePage onEnter={enter} />
      )}
    </AppLayout>
  )
}

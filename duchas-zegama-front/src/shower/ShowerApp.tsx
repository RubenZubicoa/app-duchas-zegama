import { useEffect, useState } from 'react'
import { useAppServices } from '../composition/useAppServices'
import type { Ticket } from '../domain/ticket'
import { HistoryPanel } from './HistoryPanel'
import { IncidentsPanel } from './IncidentsPanel'
import { TicketPanel } from './TicketPanel'
import type { PaymentReturnStatus, ShowerSection } from './types'

const SECTIONS = [
  { id: 'ticket', label: 'Ticket' },
  { id: 'history', label: 'Histórico' },
  { id: 'incidents', label: 'Incidencias' },
] as const

type ShowerAppProps = {
  paymentReturn?: PaymentReturnStatus
  paymentSessionId?: string | null
}

export function ShowerApp({
  paymentReturn = null,
  paymentSessionId = null,
}: ShowerAppProps) {
  const { listTickets, startPayment, confirmPayment } = useAppServices()
  const [section, setSection] = useState<ShowerSection>('ticket')
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [error, setError] = useState('')
  const [returnStatus, setReturnStatus] = useState<PaymentReturnStatus>(paymentReturn)
  const [confirmError, setConfirmError] = useState('')
  const [confirming, setConfirming] = useState(Boolean(paymentReturn === 'ok' && paymentSessionId))

  useEffect(() => {
    let active = true
    listTickets()
      .then((items) => {
        if (active) setTickets(items)
      })
      .catch((caught: unknown) => {
        if (!active) return
        setError(caught instanceof Error ? caught.message : 'No se pudieron cargar los tickets.')
      })
    return () => {
      active = false
    }
  }, [listTickets])

  useEffect(() => {
    if (returnStatus !== 'ok' || !paymentSessionId) return
    let active = true
    confirmPayment(paymentSessionId)
      .then((ticket) => {
        if (!active) return
        setTickets((current) =>
          current.some((item) => item.id === ticket.id) ? current : [ticket, ...current],
        )
        setError('')
        setConfirmError('')
        setSection('ticket')
      })
      .catch((caught: unknown) => {
        if (!active) return
        setConfirmError(caught instanceof Error ? caught.message : 'No se pudo confirmar el pago.')
      })
      .finally(() => {
        if (active) setConfirming(false)
      })
    return () => {
      active = false
    }
  }, [returnStatus, paymentSessionId, confirmPayment, listTickets])

  async function payWithStripe() {
    setReturnStatus(null)
    setConfirmError('')
    const checkout = await startPayment()
    window.location.assign(checkout.url)
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col px-5 pt-6 pb-28">
      {section === 'ticket' ? (
        <TicketPanel
          latest={tickets[0] ?? null}
          loadError={error}
          returnStatus={returnStatus}
          confirmError={confirmError}
          confirming={confirming}
          onBuy={payWithStripe}
        />
      ) : null}
      {section === 'history' ? <HistoryPanel tickets={tickets} error={error} /> : null}
      {section === 'incidents' ? <IncidentsPanel /> : null}
      <nav
        aria-label="Aplicación"
        className="fixed inset-x-0 bottom-0 border-t border-ink/10 bg-foam"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-3">
          {SECTIONS.map((item) => {
            const selected = section === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={selected ? 'page' : undefined}
                  onClick={() => setSection(item.id)}
                  className={`inline-flex min-h-14 w-full cursor-pointer items-center justify-center px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-clay ${
                    selected ? 'text-pine' : 'text-ink/60'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n'
import { useAppServices } from '../composition/useAppServices'
import type { Ticket } from '../domain/ticket'
import { HistoryPanel } from './HistoryPanel'
import { IncidentsPanel } from './IncidentsPanel'
import { TicketPanel } from './TicketPanel'
import type { PaymentReturnStatus, ShowerSection } from './types'

const SECTIONS = ['ticket', 'history', 'incidents'] as const

function rememberTicket(current: Ticket[], ticket: Ticket) {
  if (current.some((item) => item.id === ticket.id)) return current
  return [ticket, ...current]
}

function byUseDate(items: Ticket[]) {
  return [...items].sort(
    (left, right) =>
      left.useDate.localeCompare(right.useDate) || left.boughtAt.localeCompare(right.boughtAt),
  )
}

type ShowerAppProps = {
  paymentReturn?: PaymentReturnStatus
  paymentSessionId?: string | null
}

export function ShowerApp({
  paymentReturn = null,
  paymentSessionId = null,
}: ShowerAppProps) {
  const { t } = useTranslation()
  const { paymentsEnabled, listTickets, buyTicket, startPayment, confirmPayment } = useAppServices()
  const [section, setSection] = useState<ShowerSection>('ticket')
  const [tickets, setTickets] = useState<Ticket[]>([])
  const orderedTickets = byUseDate(tickets)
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
        setError(caught instanceof Error ? caught.message : i18n.t('errors.tickets'))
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
        setTickets((current) => rememberTicket(current, ticket))
        setError('')
        setConfirmError('')
        setSection('ticket')
      })
      .catch((caught: unknown) => {
        if (!active) return
        setConfirmError(caught instanceof Error ? caught.message : i18n.t('errors.confirm'))
      })
      .finally(() => {
        if (active) setConfirming(false)
      })
    return () => {
      active = false
    }
  }, [returnStatus, paymentSessionId, confirmPayment, listTickets])

  async function buyWithCode(useDate: string) {
    const ticket = await buyTicket(useDate)
    setError('')
    setTickets((current) => rememberTicket(current, ticket))
  }

  async function payWithStripe(useDate: string) {
    setReturnStatus(null)
    setConfirmError('')
    const checkout = await startPayment(useDate)
    window.location.assign(checkout.url)
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col px-5 pt-6 pb-28">
      {section === 'ticket' ? (
        <TicketPanel
          tickets={orderedTickets}
          loadError={error}
          paymentsEnabled={paymentsEnabled}
          returnStatus={returnStatus}
          confirmError={confirmError}
          confirming={confirming}
          onBuy={paymentsEnabled ? payWithStripe : buyWithCode}
        />
      ) : null}
      {section === 'history' ? <HistoryPanel tickets={orderedTickets} error={error} /> : null}
      {section === 'incidents' ? <IncidentsPanel /> : null}
      <nav
        aria-label={t('nav.label')}
        className="fixed inset-x-0 bottom-0 border-t border-ink/10 bg-foam"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-3">
          {SECTIONS.map((item) => {
            const selected = section === item
            return (
              <li key={item}>
                <button
                  type="button"
                  aria-current={selected ? 'page' : undefined}
                  onClick={() => setSection(item)}
                  className={`inline-flex min-h-14 w-full cursor-pointer items-center justify-center px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-clay ${
                    selected ? 'text-pine' : 'text-ink/60'
                  }`}
                >
                  {t(`nav.${item}`)}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n'
import type { Ticket } from '../domain/ticket'
import { formatUseDate, formatWhen, todayInMadrid, type PaymentReturnStatus } from './types'

type TicketPanelProps = {
  tickets: Ticket[]
  loadError: string
  paymentsEnabled: boolean
  returnStatus: PaymentReturnStatus
  confirmError: string
  confirming: boolean
  onBuy: (useDate: string) => Promise<void>
}

export function TicketPanel({
  tickets,
  loadError,
  paymentsEnabled,
  returnStatus,
  confirmError,
  confirming,
  onBuy,
}: TicketPanelProps) {
  const { t } = useTranslation()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [useDate, setUseDate] = useState(todayInMadrid)
  const message = error || confirmError || loadError

  async function handleBuy() {
    setError('')
    setPending(true)
    try {
      await onBuy(useDate)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : i18n.t(paymentsEnabled ? 'errors.payment' : 'errors.buy'),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <section aria-labelledby="ticket-title" className="flex flex-col gap-4">
      <div>
        <h1 id="ticket-title" className="font-serif text-3xl leading-tight text-ink">
          {t('ticket.title')}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">
          {t(paymentsEnabled ? 'ticket.description' : 'ticket.descriptionDirect')}
        </p>
      </div>
      {returnStatus === 'cancelado' && !message ? (
        <p role="status" className="text-sm text-ink/75">
          {t('ticket.cancelled')}
        </p>
      ) : null}
      {confirming ? (
        <p role="status" className="text-sm text-ink/75">
          {t('ticket.confirming')}
        </p>
      ) : null}
      {message ? (
        <p role="alert" className="text-sm text-clay">
          {message}
        </p>
      ) : null}
      <label className="flex flex-col gap-2 text-sm text-ink">
        {t('ticket.useDate')}
        <input
          type="date"
          value={useDate}
          min={todayInMadrid()}
          disabled={pending}
          onChange={(event) => setUseDate(event.target.value)}
          className="min-h-12 rounded-2xl border border-ink/15 bg-foam px-4 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:opacity-60"
        />
      </label>
      <button
        type="button"
        onClick={handleBuy}
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
      >
        {pending
          ? t(paymentsEnabled ? 'ticket.redirecting' : 'ticket.buying')
          : t('ticket.buy')}
      </button>
      {tickets.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h2 className="font-serif text-2xl leading-tight text-ink">
            {t(tickets.length === 1 ? 'ticket.code' : 'ticket.codes')}
          </h2>
          <ul className="flex flex-col gap-3">
            {tickets.map((ticket) => (
              <li key={ticket.id} className="rounded-3xl bg-pine px-5 py-6 text-foam">
                <p className="text-xs font-semibold tracking-[0.16em] text-sand uppercase">
                  {t('ticket.code')}
                </p>
                <p className="mt-2 font-mono text-4xl tracking-[0.18em]">{ticket.code}</p>
                <p className="mt-3 text-sm text-mist">
                  {t('ticket.useOn', { date: formatUseDate(ticket.useDate) })}
                </p>
                <p className="mt-1 text-sm text-mist">
                  {t('ticket.bought', { when: formatWhen(ticket.boughtAt) })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}

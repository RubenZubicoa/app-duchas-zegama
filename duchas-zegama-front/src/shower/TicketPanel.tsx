import { useState } from 'react'
import type { Ticket } from '../domain/ticket'
import { formatWhen, type PaymentReturnStatus } from './types'

type TicketPanelProps = {
  latest: Ticket | null
  loadError: string
  returnStatus: PaymentReturnStatus
  confirmError: string
  confirming: boolean
  onBuy: () => Promise<void>
}

export function TicketPanel({
  latest,
  loadError,
  returnStatus,
  confirmError,
  confirming,
  onBuy,
}: TicketPanelProps) {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const message = error || confirmError || loadError

  async function handleBuy() {
    setError('')
    setPending(true)
    try {
      await onBuy()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo iniciar el pago.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section aria-labelledby="ticket-title" className="flex flex-col gap-4">
      <div>
        <h1 id="ticket-title" className="font-serif text-3xl leading-tight text-ink">
          Ticket de ducha
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">
          Un uso de los vestuarios. El pago se hace en la página de Stripe y, al volver, recibes el
          código de acceso.
        </p>
      </div>
      {returnStatus === 'cancelado' && !message ? (
        <p role="status" className="text-sm text-ink/75">
          Has cancelado el pago. Puedes intentarlo de nuevo cuando quieras.
        </p>
      ) : null}
      {confirming ? (
        <p role="status" className="text-sm text-ink/75">
          Confirmando el pago y pidiendo el código de acceso.
        </p>
      ) : null}
      {message ? (
        <p role="alert" className="text-sm text-clay">
          {message}
        </p>
      ) : null}
      <button
        type="button"
        onClick={handleBuy}
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
      >
        {pending ? 'Redirigiendo a Stripe' : 'Comprar ticket'}
      </button>
      {latest ? (
        <div className="rounded-3xl bg-pine px-5 py-6 text-foam">
          <p className="text-xs font-semibold tracking-[0.16em] text-sand uppercase">
            Tu código
          </p>
          <p className="mt-2 font-mono text-4xl tracking-[0.18em]">{latest.code}</p>
          <p className="mt-3 text-sm text-mist">
            Comprado el {formatWhen(latest.boughtAt)}. También queda en el histórico.
          </p>
        </div>
      ) : null}
    </section>
  )
}

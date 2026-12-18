import { useState } from 'react'

export type PaymentReturnStatus = 'ok' | 'cancelado' | null

type PaymentPanelProps = {
  returnStatus: PaymentReturnStatus
  onPay: () => Promise<void>
  onClearReturnStatus: () => void
}

export function PaymentPanel({ returnStatus, onPay, onClearReturnStatus }: PaymentPanelProps) {
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handlePay() {
    setError('')
    onClearReturnStatus()
    setPending(true)
    try {
      await onPay()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo iniciar el pago.')
      setPending(false)
    }
  }

  return (
    <section aria-labelledby="pago-title" className="flex flex-col gap-4">
      <div>
        <h1 id="pago-title" className="font-serif text-3xl leading-tight text-ink">
          Pago
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">
          Paga el ticket de ducha de forma segura con Stripe. Al completar el pago recibirás el
          código de acceso en la sección Ticket.
        </p>
      </div>
      {returnStatus === 'ok' ? (
        <p role="status" className="rounded-2xl bg-mist px-4 py-3 text-sm text-pine">
          Pago recibido. Si el código aún no aparece en Ticket, espera unos segundos y actualiza la
          lista.
        </p>
      ) : null}
      {returnStatus === 'cancelado' ? (
        <p role="status" className="text-sm text-ink/75">
          Has cancelado el pago. Puedes intentarlo de nuevo cuando quieras.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={handlePay}
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink disabled:opacity-60"
      >
        {pending ? 'Redirigiendo a Stripe' : 'Ir a la pasarela de pago'}
      </button>
    </section>
  )
}

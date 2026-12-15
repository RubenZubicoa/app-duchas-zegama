import type { Ticket } from './types'
import { formatWhen } from './types'

type TicketPanelProps = {
  latest: Ticket | null
  onBuy: () => void
}

export function TicketPanel({ latest, onBuy }: TicketPanelProps) {
  return (
    <section aria-labelledby="ticket-title" className="flex flex-col gap-4">
      <div>
        <h1 id="ticket-title" className="font-serif text-3xl leading-tight text-ink">
          Ticket de ducha
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink/75">
          Un uso de los vestuarios. Al comprarlo recibes el código de acceso.
        </p>
      </div>
      <button
        type="button"
        onClick={onBuy}
        className="inline-flex min-h-12 items-center justify-center rounded-full bg-clay px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        Comprar ticket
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

import { useTranslation } from 'react-i18next'
import type { Ticket } from '../domain/ticket'
import { formatUseDate, formatWhen } from './types'

type HistoryPanelProps = {
  tickets: Ticket[]
  error: string
}

export function HistoryPanel({ tickets, error }: HistoryPanelProps) {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="historial-title">
      <h1 id="historial-title" className="font-serif text-3xl leading-tight text-ink">
        {t('history.title')}
      </h1>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-clay">
          {error}
        </p>
      ) : tickets.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-ink/75">
          {t('history.empty')}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-ink/10 overflow-hidden rounded-3xl border border-ink/10 bg-foam">
          {tickets.map((ticket) => (
            <li key={ticket.id} className="flex items-center justify-between gap-3 px-4 py-4">
              <span>
                <span className="block font-mono text-lg tracking-[0.14em] text-ink">
                  {ticket.code}
                </span>
                <span className="mt-1 block text-sm text-ink/60">
                  {t('history.useOn', { date: formatUseDate(ticket.useDate) })}
                </span>
                <span className="mt-1 block text-sm text-ink/60">
                  {formatWhen(ticket.boughtAt)}
                </span>
              </span>
              <span className="text-xs font-semibold tracking-wide text-fern uppercase">
                {t('history.shower')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

import { useEffect, useState } from 'react'
import { useAppServices } from '../composition/useAppServices'
import type { Ticket } from '../domain/ticket'
import { HistoryPanel } from './HistoryPanel'
import { IncidentsPanel } from './IncidentsPanel'
import { TicketPanel } from './TicketPanel'
import type { ShowerSection } from './types'

const SECTIONS = [
  { id: 'ticket', label: 'Ticket' },
  { id: 'history', label: 'Histórico' },
  { id: 'incidents', label: 'Incidencias' },
] as const

export function ShowerApp() {
  const { listTickets, buyTicket } = useAppServices()
  const [section, setSection] = useState<ShowerSection>('ticket')
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [error, setError] = useState('')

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

  async function purchaseTicket() {
    const ticket = await buyTicket()
    setError('')
    setTickets((current) => [ticket, ...current])
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col px-5 pt-6 pb-28">
      {section === 'ticket' ? (
        <TicketPanel latest={tickets[0] ?? null} loadError={error} onBuy={purchaseTicket} />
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

export type ShowerSection = 'ticket' | 'history' | 'incidents'

export type PaymentReturnStatus = 'ok' | 'cancelado' | null

export function formatWhen(iso: string) {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso))
}

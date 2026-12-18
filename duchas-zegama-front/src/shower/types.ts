export type ShowerSection = 'ticket' | 'payment' | 'history' | 'incidents'

export function formatWhen(iso: string) {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso))
}

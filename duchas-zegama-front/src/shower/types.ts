import i18n from '../i18n'

export type ShowerSection = 'ticket' | 'history' | 'incidents'

export type PaymentReturnStatus = 'ok' | 'cancelado' | null

export function formatWhen(iso: string) {
  const locale = i18n.language.startsWith('eu') ? 'eu-ES' : 'es-ES'
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export function todayInMadrid() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function formatUseDate(ymd: string) {
  const locale = i18n.language.startsWith('eu') ? 'eu-ES' : 'es-ES'
  const [year, month, day] = ymd.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(
    new Date(year, month - 1, day),
  )
}

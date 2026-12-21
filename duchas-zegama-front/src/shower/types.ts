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

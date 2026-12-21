import { defaultSiteUrl } from './defaults'

export { defaultSiteUrl }

export const siteUrl = (import.meta.env.VITE_SITE_URL || defaultSiteUrl).replace(/\/+$/, '')

export function languageUrl(language: 'es' | 'eu') {
  const url = new URL(`${siteUrl}/`)
  url.searchParams.set('lang', language)
  return url.toString()
}

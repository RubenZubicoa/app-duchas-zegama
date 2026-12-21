import { languageUrl, siteUrl } from './site'

function setMeta(name: string, content: string) {
  const node = document.querySelector(`meta[name="${name}"]`)
  if (node) node.setAttribute('content', content)
}

function setProperty(property: string, content: string) {
  const node = document.querySelector(`meta[property="${property}"]`)
  if (node) node.setAttribute('content', content)
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`
  const node = document.querySelector(selector)
  if (node) node.setAttribute('href', href)
}

export function applyDocumentSeo(language: 'es' | 'eu', title: string, description: string) {
  const canonical = language === 'es' ? `${siteUrl}/` : languageUrl(language)
  document.documentElement.lang = language
  document.title = title
  setMeta('description', description)
  setMeta('twitter:title', title)
  setMeta('twitter:description', description)
  setProperty('og:title', title)
  setProperty('og:description', description)
  setProperty('og:url', canonical)
  setProperty('og:locale', language === 'eu' ? 'eu_ES' : 'es_ES')
  setLink('canonical', canonical)
}

export function readRequestedLanguage() {
  try {
    const value = new URLSearchParams(window.location.search).get('lang')
    if (value === 'es' || value === 'eu') return value
  } catch {
    /* la URL puede no estar disponible */
  }
  return null
}

export function rememberLanguageInUrl(language: 'es' | 'eu') {
  const url = new URL(window.location.href)
  if (url.searchParams.get('lang') === language) return
  if (!url.searchParams.has('lang')) return
  url.searchParams.set('lang', language)
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
}

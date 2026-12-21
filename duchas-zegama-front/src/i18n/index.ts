import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import es from './locales/es.json'
import eu from './locales/eu.json'

const STORAGE_KEY = 'duchas-lang'

function readLanguage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'es' || value === 'eu') return value
  } catch {
    /* el navegador puede bloquear el almacenamiento */
  }
  return 'es'
}

function rememberLanguage(language: string) {
  const code = language.startsWith('eu') ? 'eu' : 'es'
  document.documentElement.lang = code
  document.title = i18n.t('app.title')
  try {
    localStorage.setItem(STORAGE_KEY, code)
  } catch {
    /* el navegador puede bloquear el almacenamiento */
  }
}

void i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
    eu: { translation: eu },
  },
  lng: readLanguage(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

rememberLanguage(i18n.language)
i18n.on('languageChanged', rememberLanguage)

export default i18n

import { useTranslation } from 'react-i18next'

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-foam/15 bg-pine">
      <p className="px-4 py-4 text-xs tracking-wide text-sand sm:px-8 lg:px-12">
        {t('footer')}
      </p>
    </footer>
  )
}

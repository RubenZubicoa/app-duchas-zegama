import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Footer } from './Footer'
import { Header } from './Header'
import { RequestSpinner } from './RequestSpinner'

type AppLayoutProps = {
  children: ReactNode
  inside: boolean
  onLeave: () => void
}

export function AppLayout({ children, inside, onLeave }: AppLayoutProps) {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:bg-foam focus:px-4 focus:py-2 focus:text-ink"
      >
        {t('app.skip')}
      </a>
      <Header inside={inside} onLeave={onLeave} />
      <main id="contenido" className="flex flex-1 flex-col">
        {children}
      </main>
      {inside ? null : <Footer />}
      <RequestSpinner />
    </div>
  )
}

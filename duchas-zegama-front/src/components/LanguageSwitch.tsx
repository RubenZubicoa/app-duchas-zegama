import { useTranslation } from 'react-i18next'

const LANGUAGES = ['es', 'eu'] as const

type LanguageSwitchProps = {
  tone?: 'foam' | 'ink'
}

export function LanguageSwitch({ tone = 'ink' }: LanguageSwitchProps) {
  const { i18n, t } = useTranslation()
  const current = i18n.resolvedLanguage?.startsWith('eu') ? 'eu' : 'es'

  return (
    <div role="group" aria-label={t('language.label')} className="inline-flex rounded-full p-0.5">
      {LANGUAGES.map((code) => {
        const selected = current === code
        const selectedClass =
          tone === 'foam'
            ? 'bg-sand text-pine'
            : 'bg-pine text-foam'
        const idleClass = tone === 'foam' ? 'text-foam' : 'text-ink/70'
        return (
          <button
            key={code}
            type="button"
            aria-pressed={selected}
            onClick={() => void i18n.changeLanguage(code)}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-xs font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${
              selected ? selectedClass : idleClass
            }`}
          >
            {t(`language.${code}`)}
          </button>
        )
      })}
    </div>
  )
}

import { useTranslation } from 'react-i18next'

const MARKS = ['mountain', 'fee', 'code'] as const

export function Poster() {
  const { t } = useTranslation()

  return (
    <div className="relative z-10 flex flex-col justify-end">
      <p className="text-xs font-medium tracking-[0.55em] text-sand uppercase">{t('home.place')}</p>
      <h1
        id="inicio-title"
        className="mt-3 font-serif text-[clamp(4.75rem,12vw,10.5rem)] leading-[0.8] tracking-[-0.04em] text-foam"
      >
        {t('home.title')}
      </h1>
      <p className="sr-only">{t('home.summary')}</p>
      <ol className="mt-8 grid max-w-md grid-cols-3 gap-3 border-t border-foam/20 pt-4">
        {MARKS.map((mark, index) => (
          <li key={mark}>
            <span className="block text-[0.65rem] font-medium tracking-[0.22em] text-sand">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="mt-1 block font-serif text-xl text-foam sm:text-2xl">
              {t(`home.marks.${mark}`)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

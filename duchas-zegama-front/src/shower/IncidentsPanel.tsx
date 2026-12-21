import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n'
import { useAppServices } from '../composition/useAppServices'
import type { Incident } from '../domain/incident'
import { formatWhen } from './types'

export function IncidentsPanel() {
  const { t } = useTranslation()
  const { listIncidents, reportIncident } = useAppServices()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listIncidents()
      .then((items) => {
        if (active) setIncidents(items)
      })
      .catch((caught: unknown) => {
        if (!active) return
        setError(caught instanceof Error ? caught.message : i18n.t('errors.incidents'))
      })
    return () => {
      active = false
    }
  }, [listIncidents])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const notice = text.trim()
    if (!notice) return
    setError('')
    try {
      const incident = await reportIncident(notice)
      setIncidents((current) => [incident, ...current])
      setText('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : i18n.t('errors.report'))
    }
  }

  return (
    <section aria-labelledby="incidencias-title">
      <h1 id="incidencias-title" className="font-serif text-3xl leading-tight text-ink">
        {t('incidents.title')}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink/75">{t('incidents.description')}</p>
      <form className="mt-4 flex flex-col gap-3" onSubmit={handleSubmit}>
        <label htmlFor="incidencia" className="text-sm font-medium text-ink">
          {t('incidents.label')}
        </label>
        <textarea
          id="incidencia"
          name="incidencia"
          value={text}
          maxLength={500}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          className="w-full rounded-xl border border-ink/15 bg-foam px-3 py-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
        />
        {error ? (
          <p role="alert" className="text-sm text-clay">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-pine px-6 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
        >
          {t('incidents.send')}
        </button>
      </form>
      {incidents.length > 0 ? (
        <ul className="mt-6 divide-y divide-ink/10 overflow-hidden rounded-3xl border border-ink/10 bg-foam">
          {incidents.map((incident) => (
            <li key={incident.id} className="px-4 py-4">
              <p className="text-sm leading-relaxed text-ink">{incident.text}</p>
              <p className="mt-1 text-xs text-ink/60">{formatWhen(incident.reportedAt)}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

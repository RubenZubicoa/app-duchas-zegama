import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '../composition/useAppServices'

export function RequestSpinner() {
  const { t } = useTranslation()
  const { activity } = useAppServices()
  const [visible, setVisible] = useState(() => activity.isActive())

  useEffect(() => activity.subscribe(setVisible), [activity])

  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40"
    >
      <span className="sr-only">{t('status.loading')}</span>
      <span className="size-12 rounded-full border-4 border-foam border-t-clay motion-safe:animate-spin" />
    </div>
  )
}

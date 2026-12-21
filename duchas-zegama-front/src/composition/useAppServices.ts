import { createContext, useContext } from 'react'
import i18n from '../i18n'
import type { AppServices } from './services'

export const AppServicesContext = createContext<AppServices | null>(null)

export function useAppServices() {
  const services = useContext(AppServicesContext)
  if (!services) {
    throw new Error(i18n.t('errors.services'))
  }
  return services
}

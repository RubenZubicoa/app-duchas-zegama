import type { ReactNode } from 'react'
import { appServices } from './services'
import { AppServicesContext } from './useAppServices'

export function AppServicesProvider({ children }: { children: ReactNode }) {
  return <AppServicesContext.Provider value={appServices}>{children}</AppServicesContext.Provider>
}

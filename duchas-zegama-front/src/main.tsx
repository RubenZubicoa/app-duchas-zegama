import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppServicesProvider } from './composition/AppServices.tsx'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppServicesProvider>
      <App />
    </AppServicesProvider>
  </StrictMode>,
)

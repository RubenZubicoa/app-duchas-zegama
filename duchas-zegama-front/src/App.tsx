import { useState } from 'react'
import { AppLayout } from './components/AppLayout'
import { HomePage } from './pages/HomePage'
import { ShowerApp } from './shower/ShowerApp'

export default function App() {
  const [inside, setInside] = useState(false)

  function leave() {
    setInside(false)
    window.scrollTo(0, 0)
  }

  function enter() {
    setInside(true)
    window.scrollTo(0, 0)
  }

  return (
    <AppLayout inside={inside} onLeave={leave}>
      {inside ? <ShowerApp /> : <HomePage onEnter={enter} />}
    </AppLayout>
  )
}

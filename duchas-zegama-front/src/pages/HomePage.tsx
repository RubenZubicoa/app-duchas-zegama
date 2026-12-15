import { AuthSection } from '../components/home/AuthSection'
import { ContourField } from '../components/home/ContourField'
import { Poster } from '../components/home/Poster'

type HomePageProps = {
  onEnter: () => void
}

export function HomePage({ onEnter }: HomePageProps) {
  return (
    <div
      id="inicio"
      aria-labelledby="inicio-title"
      className="relative flex flex-1 flex-col bg-pine lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]"
    >
      <div className="relative flex min-h-[28rem] flex-1 flex-col justify-end px-4 pt-10 pb-2 sm:px-8 lg:min-h-0 lg:px-12 lg:py-12">
        <ContourField />
        <Poster />
      </div>
      <div className="relative z-10 flex items-end px-4 pt-6 pb-8 sm:px-8 lg:px-8 lg:py-12">
        <AuthSection onEnter={onEnter} />
      </div>
    </div>
  )
}

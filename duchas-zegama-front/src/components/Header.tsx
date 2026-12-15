import { LogoMark } from './LogoMark'

type HeaderProps = {
  inside: boolean
  onLeave: () => void
}

export function Header({ inside, onLeave }: HeaderProps) {
  if (inside) {
    return (
      <header className="border-b border-ink/10 bg-paper/90">
        <div className="mx-auto flex h-16 max-w-lg items-center justify-between gap-3 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <LogoMark />
            <span className="truncate font-serif text-xl leading-none text-ink">
              Duchas Zegama
            </span>
          </div>
          <button
            type="button"
            onClick={onLeave}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
          >
            Salir
          </button>
        </div>
      </header>
    )
  }

  return (
    <header className="border-b border-foam/15 bg-pine text-foam">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:px-12">
        <a
          href="#inicio"
          className="flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sand"
        >
          <LogoMark tone="foam" />
          <span className="min-w-0">
            <span className="block truncate font-serif text-lg leading-none tracking-tight sm:text-xl">
              Duchas Zegama
            </span>
            <span className="mt-1 block text-[0.65rem] font-medium tracking-[0.16em] text-sand uppercase">
              Zegamako Udala
            </span>
          </span>
        </a>
        <a
          href="#acceso"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-clay px-4 text-sm font-semibold text-foam focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sand"
        >
          Acceso
        </a>
      </div>
    </header>
  )
}

const MARKS = [
  { index: '01', word: 'Monte' },
  { index: '02', word: 'Cuota' },
  { index: '03', word: 'Código' },
] as const

export function Poster() {
  return (
    <div className="relative z-10 flex flex-col justify-end">
      <p className="text-xs font-medium tracking-[0.55em] text-sand uppercase">Zegama</p>
      <h1
        id="inicio-title"
        className="mt-3 font-serif text-[clamp(4.75rem,12vw,10.5rem)] leading-[0.8] tracking-[-0.04em] text-foam"
      >
        Duchas
      </h1>
      <p className="sr-only">
        Duchas municipales en Zegama. La cuota del servicio devuelve el código de
        los vestuarios.
      </p>
      <ol className="mt-8 grid max-w-md grid-cols-3 gap-3 border-t border-foam/20 pt-4">
        {MARKS.map((mark) => (
          <li key={mark.word}>
            <span className="block text-[0.65rem] font-medium tracking-[0.22em] text-sand">
              {mark.index}
            </span>
            <span className="mt-1 block font-serif text-xl text-foam sm:text-2xl">
              {mark.word}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

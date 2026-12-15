type LogoMarkProps = {
  tone?: 'pine' | 'foam'
}

export function LogoMark({ tone = 'pine' }: LogoMarkProps) {
  const tile = tone === 'pine' ? '#1e3d32' : '#faf6ee'
  const drop = tone === 'pine' ? '#f3ecdf' : '#1e3d32'
  const ridge = tone === 'pine' ? '#e7dcc8' : '#c24b32'

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-11 shrink-0">
      <rect width="48" height="48" rx="8" fill={tile} />
      <path
        d="M8 34c6-7 10-6 16-12 6-6 10-4 16-9"
        fill="none"
        stroke={ridge}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M24 8c0 0-7 9-7 14a7 7 0 0 0 14 0c0-5-7-14-7-14z" fill={drop} />
      <circle cx="24" cy="23" r="2" fill="#c24b32" />
    </svg>
  )
}

export function ContourField() {
  return (
    <svg
      viewBox="0 0 800 640"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
    >
      <g fill="none" stroke="#e7dcc8" strokeWidth="1.15" opacity="0.55">
        <ellipse cx="640" cy="150" rx="36" ry="22" transform="rotate(-16 640 150)" />
        <ellipse cx="640" cy="150" rx="78" ry="46" transform="rotate(-16 640 150)" />
        <ellipse cx="636" cy="156" rx="128" ry="72" transform="rotate(-14 636 156)" />
        <ellipse cx="628" cy="168" rx="186" ry="102" transform="rotate(-12 628 168)" />
        <ellipse cx="610" cy="186" rx="250" ry="136" transform="rotate(-8 610 186)" />
      </g>
      <path
        d="M640 78c0 0-18 30-18 46a18 18 0 1 0 36 0c0-16-18-46-18-46z"
        fill="#c24b32"
      />
      <circle cx="640" cy="126" r="4" fill="#f3ecdf" />
    </svg>
  )
}

interface BrandMarkProps {
  size?: number
  className?: string
}

/** ATLAS emblem: an anatomical axis inside a scanning ring with a pulse notch. */
export function BrandMark({ size = 30, className }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="atlas-mark-ring" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9BC6FF" />
          <stop offset="0.55" stopColor="#6C9EF0" />
          <stop offset="1" stopColor="#E2A554" />
        </linearGradient>
        <linearGradient id="atlas-mark-core" x1="20" y1="8" x2="20" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F4F8FF" />
          <stop offset="1" stopColor="#A8C7F5" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="16.5" stroke="url(#atlas-mark-ring)" strokeWidth="1.4" opacity="0.9" />
      <circle cx="20" cy="20" r="12.2" stroke="rgba(166, 198, 244, 0.28)" strokeWidth="0.8" strokeDasharray="2 3.2" />
      <path d="M20 8.2V31.8" stroke="url(#atlas-mark-core)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M13.5 20H16.7L18.4 16.4L20.4 23.4L22.3 18.9L23.5 20H26.5" stroke="#F4F8FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="3.8" r="1.5" fill="#C7DEFF" />
      <circle cx="20" cy="36.2" r="1.2" fill="#E2A554" />
    </svg>
  )
}

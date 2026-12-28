interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Square green "M" emblem — the sole green brand accent across the site.
 */
export function BrandMark({ size = 38, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="10" fill="#16A34A" />
      <rect x="2" y="2" width="44" height="44" rx="8" stroke="#15803D" strokeWidth="2" />
      <path
        d="M11 35V13H17.2L24 25.4L30.8 13H37V35H31.5V22.4L25.8 32.8H22.2L16.5 22.4V35H11Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

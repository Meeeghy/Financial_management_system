function Wordmark({ className }) {
  return (
    <svg className={className} viewBox="0 0 250 40" role="img" aria-label="FinanceTracker">
      <g fill="none" stroke="var(--logo-finance)">
        <circle cx="20" cy="20" r="18" strokeWidth="1.5" />
        <circle cx="20" cy="20" r="13" strokeOpacity=".35" />
        <path d="M20 2v3m0 30v3M2 20h3m30 0h3" strokeOpacity=".4" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <text x="20" y="21" dominantBaseline="central" textAnchor="middle" fill="var(--logo-finance)" fontSize="16" fontWeight="800">$</text>
      <text x="50" y="26" fontSize="22" fontWeight="800" letterSpacing="-.02em">
        <tspan fill="var(--logo-finance)">Finance</tspan><tspan fill="var(--logo-tracker)">Tracker</tspan>
      </text>
    </svg>
  );
}

function Logo({ size = 120, wordmark = false, className }) {
  if (wordmark) return <Wordmark className={className} />;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: "drop-shadow(0 0 24px color-mix(in srgb, var(--logo-finance) 30%, transparent))" }}
    >
      {/* Outer circular arrows */}
      <path
        d="M60 10C87.6 10 110 32.4 110 60"
        stroke="var(--logo-finance)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="110,52 110,62 118,57" fill="var(--logo-finance)" />

      <path
        d="M60 110C32.4 110 10 87.6 10 60"
        stroke="var(--logo-finance)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="10,68 10,58 2,63" fill="var(--logo-finance)" />

      {/* Inner circle ring */}
      <circle
        cx="60"
        cy="60"
        r="35"
        stroke="var(--logo-finance)"
        strokeWidth="2"
        strokeOpacity="0.25"
        fill="none"
      />

      {/* Bar chart bars */}
      <rect x="40" y="62" width="8" height="18" rx="1.5" fill="var(--logo-finance)" fillOpacity="0.6" />
      <rect x="52" y="50" width="8" height="30" rx="1.5" fill="var(--logo-finance)" fillOpacity="0.8" />
      <rect x="64" y="42" width="8" height="38" rx="1.5" fill="var(--logo-finance)" />

      {/* Upward trending arrow */}
      <path
        d="M42 72L56 55L66 62L84 36"
        stroke="var(--logo-finance)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <polygon points="84,36 76,38 82,44" fill="var(--logo-finance)" />
    </svg>
  )
}

export default Logo

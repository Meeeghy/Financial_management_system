export default function Logo() {
  return (
    <svg className="landing-wordmark" viewBox="0 0 250 40" role="img" aria-label="FinanceTracker">
      <g fill="none" stroke="var(--logo-a, #1aff9c)">
        <circle cx="20" cy="20" r="18" strokeWidth="1.5" />
        <circle cx="20" cy="20" r="13" strokeOpacity=".35" />
        <path d="M20 2v3m0 30v3M2 20h3m30 0h3" strokeOpacity=".4" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <text x="20" y="21" dominantBaseline="central" textAnchor="middle" fill="var(--logo-a, #1aff9c)" fontSize="16" fontWeight="800">$</text>
      <text x="50" y="26" fontSize="22" fontWeight="800" letterSpacing="-.02em">
        <tspan fill="var(--logo-a, #1aff9c)">Finance</tspan><tspan fill="var(--logo-b, #ffffff)">Tracker</tspan>
      </text>
    </svg>
  );
}

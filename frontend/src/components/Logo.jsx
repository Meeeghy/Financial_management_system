function Logo({ size = 120 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_0_24px_rgba(26,255,156,0.3)]"
    >
      {/* Outer circular arrows */}
      <path
        d="M60 10C87.6 10 110 32.4 110 60"
        stroke="#1aff9c"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="110,52 110,62 118,57" fill="#1aff9c" />

      <path
        d="M60 110C32.4 110 10 87.6 10 60"
        stroke="#1aff9c"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="10,68 10,58 2,63" fill="#1aff9c" />

      {/* Inner circle ring */}
      <circle
        cx="60"
        cy="60"
        r="35"
        stroke="#1aff9c"
        strokeWidth="2"
        strokeOpacity="0.25"
        fill="none"
      />

      {/* Bar chart bars */}
      <rect x="40" y="62" width="8" height="18" rx="1.5" fill="#1aff9c" fillOpacity="0.6" />
      <rect x="52" y="50" width="8" height="30" rx="1.5" fill="#1aff9c" fillOpacity="0.8" />
      <rect x="64" y="42" width="8" height="38" rx="1.5" fill="#1aff9c" />

      {/* Upward trending arrow */}
      <path
        d="M42 72L56 55L66 62L84 36"
        stroke="#1aff9c"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <polygon points="84,36 76,38 82,44" fill="#1aff9c" />
    </svg>
  )
}

export default Logo

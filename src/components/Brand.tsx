/** Vector artwork stays crisp at navigation and footer sizes. */
export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className={`brand${inverse ? ' brand-inverse' : ''}`}>
      <svg className="brand-symbol" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M18.5 52.5A26 26 0 1 1 45.5 52.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M21.5 51L31 17.5L40.5 51M25.4 38.5H36.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M34 17.5H38.5A7.6 7.6 0 0 1 38.5 32.7H35.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="brand-type">
        <span className="wordmark-name">AURA PLUS</span>
        <span className="wordmark-sub">HEALTH &amp; WELLNESS CENTRE</span>
      </span>
    </span>
  )
}

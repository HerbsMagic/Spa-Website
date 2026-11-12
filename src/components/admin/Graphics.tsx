/** Aura Plus artwork for the admin: full logo on the login screen, symbol in the nav. */
function Symbol({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" className="aura-admin-symbol">
      <path d="M18.5 52.5A26 26 0 1 1 45.5 52.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M21.5 51L31 17.5L40.5 51M25.4 38.5H36.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M34 17.5H38.5A7.6 7.6 0 0 1 38.5 32.7H35.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function AdminLogo() {
  return (
    <span className="aura-admin-logo">
      <Symbol size={56} />
      <span>
        <strong>AURA PLUS</strong>
        <small>Studio · staff workspace</small>
      </span>
    </span>
  )
}

export function AdminIcon() {
  return (
    <span className="aura-admin-icon">
      <Symbol size={26} />
    </span>
  )
}

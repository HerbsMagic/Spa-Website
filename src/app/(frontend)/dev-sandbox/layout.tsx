import type { ReactNode } from 'react'

export const metadata = { robots: { index: false, follow: false } }

export default function SandboxLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui', background: '#f3f3f3', padding: 40 }}>{children}</body>
    </html>
  )
}

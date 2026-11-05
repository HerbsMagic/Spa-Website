import { NextResponse, type NextRequest } from 'next/server'

const LOCALES = ['ka', 'en', 'ru']
const SYSTEM = /^\/(admin|api|_next|payments|orders|admin-invoices|dev-sandbox|health|legacy-redirect|favicon|sitemap|robots|llms)(\/|\.|$)/

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  if (SYSTEM.test(pathname) || /\.[a-z0-9]{2,5}$/i.test(pathname)) return NextResponse.next()

  // Default locale strategy (docs/decisions.md): "/" -> "/ka".
  if (pathname === '/') return NextResponse.redirect(new URL(`/ka${search}`, req.url), 308)

  const first = pathname.split('/')[1] ?? ''
  if (LOCALES.includes(first)) {
    const res = NextResponse.next({ request: { headers: new Headers([...req.headers, ['x-aura-locale', first]]) } })
    return res
  }

  // Legacy / unprefixed paths: resolve through the CMS redirect map.
  const url = req.nextUrl.clone()
  url.pathname = '/legacy-redirect'
  url.search = `?path=${encodeURIComponent(pathname)}`
  const headers = new Headers(req.headers)
  headers.set('x-aura-legacy-path', pathname)
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = { matcher: ['/((?!_next/static|_next/image).*)'] }

import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

/** Older emails link here; orders (gift cards and bookings) now share one page. */
export default async function LegacyGiftOrderPage({ params, searchParams }: { params: Promise<{ locale: string; token: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, token } = await params
  const qs = new URLSearchParams(await searchParams).toString()
  redirect(`/${locale}/order/${token}${qs ? `?${qs}` : ''}`)
}

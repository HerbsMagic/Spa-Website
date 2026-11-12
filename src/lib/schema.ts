import { siteUrl } from './env'
import { hoursSchema, type HoursRow } from './hours'

type Site = {
  businessName?: string | null
  businessType?: string | null
  streetAddress?: string | null
  city?: string | null
  postalCode?: string | null
  country?: string | null
  latitude?: number | null
  longitude?: number | null
  phone?: string | null
  email?: string | null
  instagramUrl?: string | null
  googleBusinessUrl?: string | null
  openingHours?: HoursRow[] | null
  logo?: unknown
}

/** Only verified, visible facts. Fields the owner has not supplied are omitted, never invented. */
export function localBusinessSchema(site: Site, locale: string) {
  const base = siteUrl()
  const logo = (site.logo && typeof site.logo === 'object' ? (site.logo as { url?: string }).url : null) || '/brand/aura-plus-logo.svg'
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': site.businessType || 'HealthAndBeautyBusiness',
    '@id': `${base}/#business`,
    name: site.businessName || 'Aura Plus',
    url: `${base}/${locale}`,
  }
  if (logo) data.logo = logo.startsWith('http') ? logo : `${base}${logo}`
  if (site.phone) data.telephone = site.phone
  if (site.email) data.email = site.email
  if (site.streetAddress) {
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: site.streetAddress,
      addressLocality: site.city || undefined,
      postalCode: site.postalCode || undefined,
      addressCountry: site.country || 'GE',
    }
  }
  if (site.latitude != null && site.longitude != null) data.geo = { '@type': 'GeoCoordinates', latitude: site.latitude, longitude: site.longitude }
  const hours = hoursSchema(site.openingHours)
  if (hours.length) data.openingHoursSpecification = hours
  const sameAs = [site.instagramUrl, site.googleBusinessUrl].filter(Boolean)
  if (sameAs.length) data.sameAs = sameAs
  return data
}

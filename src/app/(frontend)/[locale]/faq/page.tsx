import type { Metadata } from 'next'
import { Breadcrumbs, JsonLd, RichText, richTextToPlain } from '@/components/blocks'
import { FaqSearch } from '@/components/client-bits'
import { getDictionary } from '@/i18n/dictionaries'
import { getActiveLocales, listPublic } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { buildMetadata, samePath } from '@/lib/seo'
import type { Locale } from '@/lib/locales'

export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params
  const t = getDictionary(locale)
  return buildMetadata({ locale, paths: samePath('/faq', await getActiveLocales()), title: t.faq.title })
}

export default async function FaqPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const t = getDictionary(locale)
  const faqs = await listPublic('faqs', { locale, limit: 200, where: { showOnFaqPage: { equals: true } } })
  const items = faqs.map((f) => ({ id: f.id, question: f.question, answer: <RichText data={f.answer} className="" />, text: `${f.question} ${richTextToPlain(f.answer)}` }))
  return (
    <section className="section">
      <div className="container-narrow">
        <Breadcrumbs base={siteUrl()} label={t.common.breadcrumb} items={[{ name: t.nav.home, href: `/${locale}` }, { name: t.nav.faq }]} />
        <h1 style={{ marginBottom: 'var(--s-6)' }}>{t.faq.title}</h1>
        {items.length ? <FaqSearch items={items} placeholder={t.faq.search} emptyLabel={t.faq.none} /> : <p className="empty">{t.faq.none}</p>}
      </div>
      {faqs.length ? (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: richTextToPlain(f.answer) } })),
          }}
        />
      ) : null}
    </section>
  )
}

import { APIError, type Field, type GlobalConfig } from 'payload'
import { contentEditors, hasRole, isOwner, operationsReaders } from '@/access/roles'
import { revalidateGlobal } from '@/hooks/revalidate'
import { audit } from '@/lib/audit'

const pub = { read: () => true, update: contentEditors }
const hooks = { afterChange: [revalidateGlobal] }

const httpsUrl = (v: unknown) => (!v || /^https:\/\/[^\s]+$/.test(String(v)) ? true : 'Use a full https:// address')

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: () => true, update: isOwner },
  hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Business identity',
          description: 'Name, address, phone and hours must match the Google Business Profile exactly (local SEO).',
          fields: [
            { name: 'businessName', type: 'text', required: true, localized: true, defaultValue: 'Aura Plus' },
            { name: 'tagline', type: 'text', localized: true },
            { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Official Aura Plus logo (SVG/PNG). Until supplied, a text wordmark is shown.' } },
            { name: 'streetAddress', type: 'text', localized: true },
            { name: 'city', type: 'text', localized: true },
            { name: 'postalCode', type: 'text' },
            { name: 'country', type: 'text', defaultValue: 'GE' },
            {
              type: 'row',
              fields: [
                { name: 'latitude', type: 'number' },
                { name: 'longitude', type: 'number' },
              ],
            },
            { name: 'phone', type: 'text', admin: { description: 'International format, e.g. +995 5XX XXX XXX' } },
            { name: 'email', type: 'email' },
            {
              name: 'openingHours',
              type: 'array',
              fields: [
                {
                  name: 'days',
                  type: 'select',
                  hasMany: true,
                  required: true,
                  options: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
                },
                { name: 'opens', type: 'text', required: true, admin: { description: 'HH:MM, Tbilisi time' } },
                { name: 'closes', type: 'text', required: true },
              ],
            },
            { name: 'hoursNote', type: 'text', localized: true, admin: { description: 'e.g. holiday changes' } },
            { name: 'arrivalInfo', label: 'Parking & arrival', type: 'textarea', localized: true },
            { name: 'mapEmbedUrl', type: 'text', validate: httpsUrl, admin: { description: 'Google Maps embed URL. Loaded only after visitor consents to external media.' } },
            { name: 'directionsUrl', type: 'text', validate: httpsUrl },
            { name: 'googleBusinessUrl', label: 'Google Business Profile reviews URL', type: 'text', validate: httpsUrl },
            {
              name: 'businessType',
              type: 'select',
              defaultValue: 'HealthAndBeautyBusiness',
              options: ['HealthAndBeautyBusiness', 'DaySpa', 'LocalBusiness'],
              admin: { description: 'Schema.org type. Choose what matches the real business (do not pick a clinical type).' },
            },
          ],
        },
        {
          label: 'Header & social',
          fields: [
            { name: 'whatsappNumber', type: 'text', admin: { description: 'Digits with country code, e.g. 9955XXXXXXXX. Empty = icon hidden.' } },
            {
              name: 'whatsappMessage',
              type: 'text',
              localized: true,
              admin: { description: 'Opening message. The website address is added automatically.' },
            },
            { name: 'showFloatingWhatsapp', type: 'checkbox', defaultValue: true },
            { name: 'instagramUrl', type: 'text', validate: httpsUrl },
          ],
        },
        {
          label: 'Languages',
          fields: [
            {
              name: 'activeLocales',
              type: 'select',
              hasMany: true,
              defaultValue: ['ka', 'en'],
              options: [
                { label: 'Georgian (always on)', value: 'ka' },
                { label: 'English (always on)', value: 'en' },
                { label: 'Russian', value: 'ru' },
              ],
              admin: {
                description:
                  'Russian stays hidden from the language switcher, sitemap and public URLs until ticked. Only tick once translations are reviewed.',
              },
            },
          ],
        },
        {
          label: 'Modules',
          fields: [
            {
              name: 'herbaura',
              type: 'group',
              fields: [
                { name: 'mode', type: 'select', defaultValue: 'landing', options: [{ label: 'Landing page on this site', value: 'landing' }, { label: 'Link to separate website', value: 'external' }] },
                { name: 'externalUrl', type: 'text', validate: httpsUrl },
              ],
            },
          ],
        },
        {
          label: 'Search & analytics',
          fields: [
            { name: 'defaultShareImage', type: 'upload', relationTo: 'media' },
            { name: 'ga4MeasurementId', type: 'text', validate: (v: unknown) => (!v || /^G-[A-Z0-9]{4,}$/.test(String(v)) ? true : 'Format G-XXXXXXX') },
            { name: 'searchConsoleToken', type: 'text', admin: { description: 'google-site-verification content value' }, validate: (v: unknown) => (!v || /^[A-Za-z0-9_-]{10,100}$/.test(String(v)) ? true : 'Token characters only') },
            { name: 'allowSearchCrawlers', type: 'checkbox', defaultValue: true },
            { name: 'allowOAISearchBot', label: 'Allow OAI-SearchBot (ChatGPT search)', type: 'checkbox', defaultValue: true },
            { name: 'allowGPTBot', label: 'Allow GPTBot (model training)', type: 'checkbox', defaultValue: false },
            { name: 'allowOtherAITraining', label: 'Allow other AI training crawlers (CCBot, Google-Extended, ClaudeBot)', type: 'checkbox', defaultValue: false },
          ],
        },
      ],
    },
  ],
}

const ctaFields: Field[] = [
  { name: 'label', type: 'text', localized: true },
  { name: 'href', type: 'text' },
]

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Homepage',
  admin: { group: 'Pages' },
  access: pub,
  hooks,
  versions: { drafts: true, max: 20 },
  fields: [
    { name: 'heroHeading', type: 'text', required: true, localized: true },
    { name: 'heroText', type: 'textarea', localized: true },
    { name: 'heroPoster', type: 'upload', relationTo: 'media', admin: { description: 'Required still image. Shown immediately and to visitors with reduced motion or data saving.' } },
    { name: 'heroVideo', type: 'upload', relationTo: 'media', admin: { description: 'Optional licensed muted loop (mp4/webm, under 4 MB). Never a YouTube embed.' } },
    { name: 'primaryCta', type: 'group', fields: ctaFields },
    { name: 'secondaryCta', type: 'group', fields: ctaFields },
    {
      name: 'principles',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    { name: 'aboutHeading', type: 'text', localized: true },
    { name: 'aboutText', type: 'textarea', localized: true },
    { name: 'aboutImage', type: 'upload', relationTo: 'media' },
    {
      name: 'campaign',
      type: 'group',
      admin: { description: 'Optional seasonal announcement shown on the homepage.' },
      fields: [
        { name: 'active', type: 'checkbox', defaultValue: false },
        { name: 'text', type: 'text', localized: true },
        { name: 'href', type: 'text' },
        { name: 'endsAt', type: 'date' },
      ],
    },
  ],
}

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About / Our expertise',
  admin: { group: 'Pages' },
  access: pub,
  hooks,
  versions: { drafts: true, max: 20 },
  fields: [
    { name: 'heading', type: 'text', required: true, localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    { name: 'history', type: 'richText', localized: true },
    { name: 'approach', type: 'richText', localized: true },
    {
      name: 'standards',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    { name: 'founder', type: 'relationship', relationTo: 'specialists' },
    {
      name: 'associationStatement',
      type: 'textarea',
      localized: true,
      admin: { description: 'Founder / association wording (ABOUT-03). Only publish the officially approved title and organisation name.' },
    },
    { name: 'associationApproved', type: 'checkbox', defaultValue: false },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
}

export const CorporatePage: GlobalConfig = {
  slug: 'corporate-page',
  label: 'Aura for Business Customers',
  admin: { group: 'Pages' },
  access: pub,
  hooks,
  versions: { drafts: true, max: 20 },
  fields: [
    { name: 'heading', type: 'text', required: true, localized: true },
    { name: 'intro', type: 'textarea', localized: true },
    {
      name: 'offers',
      type: 'array',
      fields: [
        { name: 'key', type: 'text', required: true, admin: { description: 'Stable id used in the enquiry form, e.g. employee-wellness' } },
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'text', type: 'textarea', localized: true },
      ],
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'closingText', type: 'textarea', localized: true },
  ],
}

export const HerbauraPage: GlobalConfig = {
  slug: 'herbaura-page',
  label: 'Herbaura',
  admin: { group: 'Pages' },
  access: pub,
  hooks,
  versions: { drafts: true, max: 20 },
  fields: [
    { name: 'heading', type: 'text', required: true, localized: true, defaultValue: 'Herbaura' },
    { name: 'intro', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'launchNote', type: 'text', localized: true },
    {
      name: 'accent',
      type: 'text',
      defaultValue: '#4F6B3A',
      admin: { description: 'Herbaura accent colour (its own identity, until brand assets arrive).' },
      validate: (v: unknown) => (!v || /^#[0-9a-fA-F]{6}$/.test(String(v)) ? true : 'Hex colour, e.g. #4F6B3A'),
    },
  ],
}

export const GiftCardSettings: GlobalConfig = {
  slug: 'gift-card-settings',
  label: 'Gift cards & payments',
  admin: { group: 'Settings' },
  access: { read: operationsReaders, update: isOwner },
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        if (data?.surcharge?.enabled) {
          const s = data.surcharge
          if (!s.approvalReference || String(s.approvalReference).trim().length < 10) {
            throw new APIError('Enabling a surcharge needs a recorded business/legal/provider approval reference (OD-08).', 400)
          }
          if (!Number.isInteger(s.basisPoints) || s.basisPoints < 1 || s.basisPoints > 1000) {
            throw new APIError('Surcharge must be between 1 and 1000 basis points (0.01%–10%).', 400)
          }
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        if (req.user) {
          await audit(req.payload, {
            action: 'settings.gift_cards',
            entity: 'gift-card-settings',
            entityId: 'global',
            before: { checkoutEnabled: previousDoc?.checkoutEnabled, methods: previousDoc?.methods, surcharge: previousDoc?.surcharge },
            after: { checkoutEnabled: doc.checkoutEnabled, methods: doc.methods, surcharge: doc.surcharge },
            actor: { id: req.user.id, email: (req.user as { email?: string }).email },
          }, req)
        }
        return doc
      },
      revalidateGlobal,
    ],
  },
  fields: [
    {
      name: 'checkoutEnabled',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'When off, the gift card page shows the values but asks visitors to enquire instead.' },
    },
    { name: 'introText', type: 'textarea', localized: true },
    { name: 'cardDesign', type: 'upload', relationTo: 'media', admin: { description: 'Existing Aura Plus gift card design, shown as an illustrative preview.' } },
    {
      name: 'methods',
      label: 'Payment methods offered',
      type: 'select',
      hasMany: true,
      defaultValue: ['card'],
      options: [
        { label: 'Card (hosted payment page)', value: 'card' },
        { label: 'Google Pay (via provider page)', value: 'google_pay' },
        { label: 'Apple Pay (via provider page)', value: 'apple_pay' },
      ],
      admin: { description: 'Only enable methods your merchant account actually supports.' },
    },
    {
      name: 'surcharge',
      type: 'group',
      admin: { description: 'Disabled by default. Only enable when legally and contractually permitted (OD-08).' },
      fields: [
        { name: 'enabled', type: 'checkbox', defaultValue: false },
        { name: 'basisPoints', type: 'number', defaultValue: 0, admin: { description: '100 = 1%' } },
        { name: 'label', type: 'text', localized: true, defaultValue: 'Card processing fee' },
        { name: 'approvalReference', type: 'textarea' },
      ],
    },
    {
      name: 'invoice',
      type: 'group',
      label: 'Invoice details',
      admin: { description: 'Confirm format, numbering, tax treatment and mandatory fields with the accountant (OD-09).' },
      fields: [
        { name: 'formatApproved', type: 'checkbox', defaultValue: false, admin: { description: 'Until approved, invoices carry a visible "format pending approval" note.' } },
        { name: 'prefix', type: 'text', defaultValue: 'AP', validate: (v: unknown) => (/^[A-Z]{1,6}$/.test(String(v ?? '')) ? true : '1–6 capital letters') },
        { name: 'legalName', type: 'text' },
        { name: 'companyId', label: 'Identification code', type: 'text' },
        { name: 'vatNumber', type: 'text' },
        { name: 'vatNote', type: 'text', localized: true, admin: { description: 'e.g. "Not VAT registered" — accountant to confirm.' } },
        { name: 'address', type: 'textarea', localized: true },
        { name: 'footerNote', type: 'textarea', localized: true },
      ],
    },
    { name: 'termsVersion', type: 'text', defaultValue: 'draft-1' },
  ],
}

export const NotificationSettings: GlobalConfig = {
  slug: 'notification-settings',
  label: 'Email notifications',
  admin: { group: 'Settings' },
  access: { read: ({ req }) => hasRole(req.user as never, 'owner', 'operations'), update: isOwner },
  fields: [
    { name: 'orderRecipients', type: 'array', fields: [{ name: 'email', type: 'email', required: true }] },
    { name: 'enquiryRecipients', type: 'array', fields: [{ name: 'email', type: 'email', required: true }] },
    { name: 'corporateRecipients', type: 'array', fields: [{ name: 'email', type: 'email', required: true }] },
    { name: 'privacyRecipients', type: 'array', fields: [{ name: 'email', type: 'email', required: true }] },
    { name: 'alertRecipients', label: 'Failure alerts', type: 'array', fields: [{ name: 'email', type: 'email', required: true }] },
    {
      name: 'templates',
      type: 'group',
      admin: { description: 'Optional extra text added to customer emails, per language.' },
      fields: [
        { name: 'orderIntro', type: 'textarea', localized: true },
        { name: 'enquiryIntro', type: 'textarea', localized: true },
        { name: 'signature', type: 'textarea', localized: true },
      ],
    },
  ],
}

export const globals = [SiteSettings, HomePage, AboutPage, CorporatePage, HerbauraPage, GiftCardSettings, NotificationSettings]

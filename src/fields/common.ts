import type { Field } from 'payload'

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ა-ჿЀ-ӿ]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)

/** Localised, URL-safe slug. Georgian/Cyrillic letters are allowed in URLs. */
export const slugField = (from = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  localized: true,
  index: true,
  required: true,
  admin: {
    position: 'sidebar',
    description: 'Address of this page in this language. Lowercase letters, numbers and hyphens.',
  },
  validate: (value: unknown) =>
    typeof value === 'string' && /^[a-z0-9ა-ჿЀ-ӿ]+(-[a-z0-9ა-ჿЀ-ӿ]+)*$/.test(value)
      ? true
      : 'Use lowercase letters, numbers and single hyphens only.',
  hooks: {
    beforeValidate: [
      ({ value, siblingData }) => {
        if (typeof value === 'string' && value.length > 0) return slugify(value)
        const source = siblingData?.[from]
        return typeof source === 'string' ? slugify(source) : value
      },
    ],
  },
})

/**
 * Per-language readiness. A document is only shown publicly in a language when
 * that language's translation is marked approved (PDF §16: never present an
 * incomplete or machine-generated translation as finished content).
 */
export const translationReadyField: Field = {
  name: 'translationReady',
  type: 'checkbox',
  localized: true,
  defaultValue: false,
  admin: {
    position: 'sidebar',
    description: 'Tick once this language version has been reviewed and approved for publication.',
  },
}

export const sortOrderField: Field = {
  name: 'sortOrder',
  type: 'number',
  defaultValue: 100,
  admin: { position: 'sidebar', description: 'Lower numbers appear first.' },
}

/** Marks development fixtures. Demo records are excluded from production builds and sitemaps. */
export const demoField: Field = {
  name: 'isDemo',
  type: 'checkbox',
  defaultValue: false,
  admin: {
    position: 'sidebar',
    readOnly: true,
    description: 'Development sample content. Not approved business information.',
  },
}

export const approvalNote = (label: string): Field => ({
  name: 'approvalNote',
  type: 'textarea',
  admin: {
    position: 'sidebar',
    description: `${label} Record who approved this content and when (e.g. professional review for health statements).`,
  },
})

import type { CollectionConfig, Field } from 'payload'
import { contentEditors, flaggedPublishedOrStaff, publishedOrStaff } from '@/access/roles'
import { approvalNote, demoField, slugField, sortOrderField, translationReadyField } from '@/fields/common'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

const contentAccess = {
  read: publishedOrStaff,
  create: contentEditors,
  update: contentEditors,
  delete: contentEditors,
}

const versioned = {
  drafts: { autosave: false, schedulePublish: true },
  maxPerDoc: 25,
}

const hooks = { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] }

const media = (name: string, label?: string, required = false): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  required,
})

const faqRel: Field = {
  name: 'faqs',
  type: 'relationship',
  relationTo: 'faqs',
  hasMany: true,
  admin: { description: 'FAQs shown on this page.' },
}

// ---------- Procedures ----------

export const ProcedureCategories: CollectionConfig = {
  slug: 'procedure-categories',
  labels: { singular: 'Procedure category', plural: 'Procedure categories' },
  admin: { useAsTitle: 'title', group: 'Catalogue', defaultColumns: ['title', 'sortOrder'] },
  access: { ...contentAccess, read: () => true },
  hooks,
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    slugField(),
    { name: 'description', type: 'textarea', localized: true },
    sortOrderField,
    demoField,
  ],
}

export const Procedures: CollectionConfig = {
  slug: 'procedures',
  admin: {
    useAsTitle: 'title',
    group: 'Catalogue',
    defaultColumns: ['title', 'category', 'sortOrder', '_status', 'updatedAt'],
    preview: (doc, { locale }) => `/${locale}/procedures/${doc.slug}?preview=1`,
  },
  access: contentAccess,
  versions: versioned,
  hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true },
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              localized: true,
              maxLength: 320,
              admin: { description: 'One or two plain sentences: what this is and who it is for. Shown first and used by search engines.' },
            },
            { name: 'category', type: 'relationship', relationTo: 'procedure-categories', required: true },
            { name: 'note', label: 'Sub-line (as on the price list)', type: 'text', localized: true, admin: { description: 'e.g. "Coffee, chocolate, honey" or "Children aged 0–14".' } },
            {
              type: 'row',
              fields: [
                {
                  name: 'kind',
                  type: 'select',
                  defaultValue: 'treatment',
                  options: [
                    { label: 'Treatment', value: 'treatment' },
                    { label: 'Consultation', value: 'consultation' },
                  ],
                },
                {
                  name: 'icon',
                  type: 'select',
                  defaultValue: 'waves',
                  admin: { description: 'Round treatment icon shown on specialist profiles and the menu.' },
                  options: ['consult', 'waves', 'cup', 'drop', 'face', 'fascia', 'stone', 'hands', 'child', 'chair', 'leaf', 'spine', 'foot', 'sculpt', 'aroma', 'compress'],
                },
                { name: 'fourHands', label: 'Four hands (two therapists)', type: 'checkbox', defaultValue: false },
                { name: 'bookable', label: 'Bookable online', type: 'checkbox', defaultValue: true },
              ],
            },
            {
              name: 'experience',
              label: 'Preferred experience (for "Find your aura")',
              type: 'select',
              hasMany: true,
              options: [
                { label: 'Deep and focused', value: 'deep' },
                { label: 'Gentle and calming', value: 'gentle' },
                { label: 'Restorative / recovery', value: 'restore' },
                { label: 'Face and skin', value: 'face' },
              ],
            },
            { name: 'whatHappens', label: 'What happens during the session', type: 'richText', localized: true },
            { name: 'body', label: 'Further detail', type: 'richText', localized: true },
            { name: 'purpose', label: 'Purpose and potential benefits (approved wording)', type: 'richText', localized: true },
            { name: 'suitability', type: 'richText', localized: true },
            {
              name: 'consultation',
              label: 'Contraindications / consultation guidance',
              type: 'richText',
              localized: true,
            },
            { name: 'preparation', type: 'textarea', localized: true },
          ],
        },
        {
          label: 'Duration & price',
          fields: [
            {
              name: 'options',
              label: 'Duration options',
              type: 'array',
              minRows: 1,
              required: true,
              fields: [
                { name: 'minutes', type: 'number', required: true, min: 5, max: 600 },
                {
                  name: 'priceMinor',
                  label: 'Price (tetri, e.g. 12000 = ₾120)',
                  type: 'number',
                  required: true,
                  min: 0,
                  validate: (v: unknown) => (Number.isSafeInteger(v) && (v as number) >= 0 ? true : 'Whole tetri only.'),
                },
                { name: 'label', type: 'text', localized: true },
              ],
            },
            {
              name: 'currency',
              type: 'select',
              defaultValue: 'GEL',
              options: ['GEL'],
              admin: { description: 'Other currencies require merchant confirmation (OD-07).' },
            },
            {
              name: 'priceOnRequest',
              type: 'checkbox',
              defaultValue: false,
              admin: { description: 'Hide prices and show "Price on consultation" instead.' },
            },
          ],
        },
        {
          label: 'Media & relations',
          fields: [
            media('heroImage', 'Main image'),
            { name: 'gallery', type: 'upload', relationTo: 'media', hasMany: true },
            { name: 'specialists', type: 'relationship', relationTo: 'specialists', hasMany: true },
            { name: 'related', type: 'relationship', relationTo: 'procedures', hasMany: true },
            faqRel,
          ],
        },
      ],
    },
    slugField(),
    translationReadyField,
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    sortOrderField,
    approvalNote('Health statements require qualified professional review.'),
    demoField,
  ],
}

// ---------- Programmes ----------

export const Programs: CollectionConfig = {
  slug: 'programs',
  labels: { singular: 'Programme', plural: 'Programmes' },
  admin: {
    useAsTitle: 'title',
    group: 'Catalogue',
    defaultColumns: ['title', 'durationDays', '_status', 'updatedAt'],
    preview: (doc, { locale }) => `/${locale}/programs/${doc.slug}?preview=1`,
  },
  access: contentAccess,
  versions: versioned,
  hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'title', type: 'text', required: true, localized: true },
            { name: 'positioning', label: 'Positioning line', type: 'text', localized: true, maxLength: 160 },
            { name: 'summary', type: 'textarea', required: true, localized: true, maxLength: 360 },
            {
              name: 'durationDays',
              type: 'number',
              required: true,
              min: 1,
              max: 60,
              admin: { description: 'Any number of days. 5- and 7-day formats are examples, not limits.' },
            },
            {
              name: 'goal',
              label: 'Wellness objective',
              type: 'select',
              options: [
                { label: 'Rest and reset', value: 'reset' },
                { label: 'Movement and recovery', value: 'recovery' },
                { label: 'Calm and balance', value: 'balance' },
                { label: 'Other', value: 'other' },
              ],
            },
            { name: 'intro', type: 'richText', localized: true },
            {
              name: 'itinerary',
              label: 'Day-by-day structure',
              type: 'array',
              fields: [
                { name: 'day', type: 'number', required: true, min: 1 },
                { name: 'title', type: 'text', required: true, localized: true },
                { name: 'description', type: 'textarea', localized: true },
                { name: 'procedures', type: 'relationship', relationTo: 'procedures', hasMany: true },
              ],
            },
            {
              name: 'inclusions',
              type: 'array',
              fields: [{ name: 'item', type: 'text', required: true, localized: true }],
            },
            {
              name: 'exclusions',
              type: 'array',
              fields: [{ name: 'item', type: 'text', required: true, localized: true }],
            },
            { name: 'preparation', type: 'richText', localized: true },
            { name: 'consultation', label: 'Suitability / consultation guidance', type: 'richText', localized: true },
          ],
        },
        {
          label: 'Price',
          fields: [
            {
              name: 'priceFromMinor',
              label: 'Price from (tetri). Leave empty for "on request".',
              type: 'number',
              min: 0,
              validate: (v: unknown) => (v == null || Number.isSafeInteger(v) ? true : 'Whole tetri only.'),
            },
            { name: 'priceNote', type: 'text', localized: true },
          ],
        },
        {
          label: 'Media & relations',
          fields: [
            media('heroImage', 'Cover image'),
            media('heroVideo', 'Optional muted cover video (mp4/webm)'),
            { name: 'specialists', type: 'relationship', relationTo: 'specialists', hasMany: true },
            faqRel,
          ],
        },
      ],
    },
    slugField(),
    translationReadyField,
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    sortOrderField,
    approvalNote('Programme claims require review.'),
    demoField,
  ],
}

// ---------- Specialists ----------

export const Specialists: CollectionConfig = {
  slug: 'specialists',
  admin: {
    useAsTitle: 'name',
    group: 'People',
    defaultColumns: ['name', 'role', '_status', 'sortOrder'],
  },
  access: contentAccess,
  versions: versioned,
  hooks,
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    slugField('name'),
    { name: 'role', label: 'Role / specialty', type: 'text', required: true, localized: true },
    { name: 'shortBio', type: 'textarea', localized: true, maxLength: 400 },
    { name: 'bio', type: 'richText', localized: true },
    {
      name: 'credentials',
      type: 'array',
      admin: { description: 'Only publish credentials Aura Plus has verified and approved.' },
      fields: [
        { name: 'title', type: 'text', required: true, localized: true },
        { name: 'issuer', type: 'text', localized: true },
        { name: 'year', type: 'number' },
      ],
    },
    { name: 'experienceYears', type: 'number', min: 0, max: 70 },
    { name: 'yearsAtAura', label: 'Years at Aura Plus', type: 'number', min: 0, max: 70 },
    { name: 'highlights', label: 'Specialities line (card)', type: 'textarea', localized: true },
    {
      name: 'cardLines',
      label: 'Card facts (founder card)',
      type: 'array',
      admin: { description: 'If set, the profile card shows exactly these verified lines instead of the role/specialities.' },
      fields: [{ name: 'text', type: 'text', required: true, localized: true }],
    },
    {
      name: 'treatments',
      label: 'Confirmed treatments (icons + booking)',
      type: 'relationship',
      relationTo: 'procedures',
      hasMany: true,
      admin: { description: 'Only procedures specifically confirmed for this specialist. Shown as round icons and offered in "Book a Treatment".' },
    },
    {
      name: 'offersConsultation',
      label: 'Manual therapist — show "Book a Consultation"',
      type: 'checkbox',
      defaultValue: false,
    },
    { name: 'consultation', label: 'Consultation offered', type: 'relationship', relationTo: 'procedures', admin: { condition: (d) => Boolean(d?.offersConsultation) } },
    {
      name: 'schedule',
      label: 'Working hours (Tbilisi time)',
      type: 'array',
      admin: { description: 'Empty = default hours from Online booking settings.' },
      fields: [
        { name: 'days', type: 'select', hasMany: true, required: true, options: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] },
        { name: 'opens', type: 'text', required: true, defaultValue: '10:00' },
        { name: 'closes', type: 'text', required: true, defaultValue: '20:00' },
      ],
    },
    {
      name: 'timeOff',
      type: 'array',
      fields: [
        { name: 'from', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'to', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
    { name: 'bookable', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    media('photo'),
    media('signature', 'Signature image (optional)'),
    { name: 'isFounder', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'credentialsApproved',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Required before credentials are shown publicly.' },
    },
    translationReadyField,
    sortOrderField,
    demoField,
  ],
}

// ---------- FAQ ----------

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { useAsTitle: 'question', group: 'Content', defaultColumns: ['question', 'topic', 'sortOrder'] },
  access: contentAccess,
  versions: versioned,
  hooks,
  fields: [
    { name: 'question', type: 'text', required: true, localized: true },
    { name: 'answer', type: 'richText', required: true, localized: true },
    {
      name: 'topic',
      type: 'select',
      required: true,
      defaultValue: 'general',
      options: [
        { label: 'General', value: 'general' },
        { label: 'Choosing a procedure', value: 'procedures' },
        { label: 'Programmes', value: 'programs' },
        { label: 'First visit & preparation', value: 'visit' },
        { label: 'Gift cards', value: 'gift-cards' },
        { label: 'Appointments & enquiries', value: 'appointments' },
        { label: 'Corporate', value: 'corporate' },
      ],
    },
    { name: 'showOnFaqPage', type: 'checkbox', defaultValue: true },
    translationReadyField,
    sortOrderField,
    demoField,
  ],
}

// ---------- Testimonials (moderated) ----------

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'displayName',
    group: 'People',
    defaultColumns: ['displayName', 'moderation', 'published', 'updatedAt'],
  },
  access: { ...contentAccess, read: flaggedPublishedOrStaff('published') },
  hooks: {
    ...hooks,
    beforeChange: [
      ({ data }) => {
        // Only approved testimonials with recorded permission can be published.
        if (data.published && (data.moderation !== 'approved' || !data.permissionEvidence)) {
          throw new Error('A testimonial needs moderation "Approved" and a permission record before publishing.')
        }
        if (data.photo && !data.photoPermission) {
          throw new Error('Customer photos require documented permission.')
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'quote', type: 'textarea', required: true, localized: true, maxLength: 800 },
    { name: 'displayName', type: 'text', required: true, admin: { description: 'As the customer agreed to be named, e.g. "Nino, Tbilisi".' } },
    { name: 'context', type: 'text', localized: true, admin: { description: 'e.g. procedure or programme attended' } },
    { name: 'procedure', type: 'relationship', relationTo: 'procedures' },
    {
      name: 'moderation',
      type: 'select',
      defaultValue: 'pending',
      required: true,
      options: [
        { label: 'Pending review', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'published', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      name: 'permissionEvidence',
      type: 'textarea',
      admin: { description: 'Where and when the customer gave permission to publish (required to publish).' },
    },
    media('photo'),
    { name: 'photoPermission', type: 'textarea' },
    { name: 'receivedAt', type: 'date' },
    sortOrderField,
    demoField,
  ],
}

// ---------- Wellness Journal ----------

export const JournalCategories: CollectionConfig = {
  slug: 'journal-categories',
  labels: { singular: 'Journal category', plural: 'Journal categories' },
  admin: { useAsTitle: 'title', group: 'Journal' },
  access: { ...contentAccess, read: () => true },
  hooks,
  fields: [{ name: 'title', type: 'text', required: true, localized: true }, slugField(), sortOrderField, demoField],
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Journal article', plural: 'Journal articles' },
  admin: {
    useAsTitle: 'title',
    group: 'Journal',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    preview: (doc, { locale }) => `/${locale}/journal/${doc.slug}?preview=1`,
  },
  access: contentAccess,
  versions: versioned,
  hooks,
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'excerpt', type: 'textarea', required: true, localized: true, maxLength: 320 },
    { name: 'body', type: 'richText', required: true, localized: true },
    media('heroImage', 'Cover image'),
    { name: 'category', type: 'relationship', relationTo: 'journal-categories' },
    {
      name: 'tags',
      type: 'array',
      fields: [{ name: 'tag', type: 'text', required: true, localized: true }],
    },
    { name: 'author', type: 'relationship', relationTo: 'specialists' },
    {
      name: 'reviewer',
      label: 'Professional reviewer',
      type: 'relationship',
      relationTo: 'specialists',
      admin: { description: 'Required when the article makes health-related statements.' },
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'reviewedAt', type: 'date', admin: { position: 'sidebar' } },
    {
      name: 'references',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'url', type: 'text', validate: (v: unknown) => (!v || /^https:\/\//.test(String(v)) ? true : 'Use an https:// link') },
      ],
    },
    { name: 'relatedProcedures', type: 'relationship', relationTo: 'procedures', hasMany: true },
    { name: 'relatedPrograms', type: 'relationship', relationTo: 'programs', hasMany: true },
    slugField(),
    translationReadyField,
    demoField,
  ],
}

// ---------- Legal & policy pages ----------

export const LegalPages: CollectionConfig = {
  slug: 'legal-pages',
  labels: { singular: 'Policy page', plural: 'Policy pages' },
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'kind', 'legalApproved', '_status'] },
  access: contentAccess,
  versions: versioned,
  hooks,
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: 'Privacy policy', value: 'privacy' },
        { label: 'Cookie policy', value: 'cookies' },
        { label: 'Terms & gift card purchase conditions', value: 'terms' },
        { label: 'Booking, cancellation, refund & gift card policy', value: 'booking' },
        { label: 'Accessibility statement', value: 'accessibility' },
      ],
    },
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'body', type: 'richText', required: true, localized: true },
    { name: 'version', type: 'text', required: true, defaultValue: 'draft-1' },
    {
      name: 'legalApproved',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Approved by Aura Plus legal adviser (OD-15). Unapproved policies show a draft notice.' },
    },
    { name: 'effectiveFrom', type: 'date', admin: { position: 'sidebar' } },
    slugField(),
    translationReadyField,
    demoField,
  ],
}

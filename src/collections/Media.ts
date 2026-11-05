import type { CollectionConfig } from 'payload'
import { contentEditors } from '@/access/roles'

// Public, optimised media. Private documents (invoices) never live here.
export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content', defaultColumns: ['filename', 'alt', 'licence', 'updatedAt'] },
  access: {
    read: () => true,
    create: contentEditors,
    update: contentEditors,
    delete: contentEditors,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'Describe the image for people who cannot see it. Leave decorative images as "".' },
    },
    {
      name: 'licence',
      type: 'select',
      required: true,
      defaultValue: 'owned',
      options: [
        { label: 'Owned by Aura Plus', value: 'owned' },
        { label: 'Licensed (see notes)', value: 'licensed' },
        { label: 'Provisional placeholder — replace before launch', value: 'placeholder' },
      ],
    },
    { name: 'credit', type: 'text', admin: { description: 'Photographer / source and licence reference.' } },
    {
      name: 'personConsent',
      type: 'textarea',
      admin: { description: 'If an identifiable customer appears, reference the documented permission here.' },
    },
  ],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm'],
    imageSizes: [
      { name: 'thumb', width: 480 },
      { name: 'card', width: 960 },
      { name: 'wide', width: 1600 },
      { name: 'hero', width: 2400 },
    ],
    formatOptions: { format: 'webp', options: { quality: 78 } },
    adminThumbnail: 'thumb',
    focalPoint: true,
  },
}

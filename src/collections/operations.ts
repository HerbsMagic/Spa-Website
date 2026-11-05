import type { CollectionConfig } from 'payload'
import { contentEditors, isOwner, nobody, operationsReaders, operationsTeam } from '@/access/roles'
import { revalidateAfterChange } from '@/hooks/revalidate'
import { audit } from '@/lib/audit'

const statusHistoryHook: CollectionConfig['hooks'] = {
  afterChange: [
    async ({ doc, previousDoc, req, operation, collection }) => {
      if (operation === 'update' && req.user && previousDoc?.status !== doc.status) {
        await audit(
          req.payload,
          {
            action: `${collection.slug}.status`,
            entity: collection.slug,
            entityId: doc.id,
            before: { status: previousDoc?.status },
            after: { status: doc.status },
            actor: { id: req.user.id, email: (req.user as { email?: string }).email },
          },
          req,
        )
      }
      return doc
    },
  ],
}

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'name',
    group: 'Operations',
    defaultColumns: ['name', 'kind', 'status', 'assignee', 'createdAt'],
    listSearchableFields: ['name', 'email', 'company', 'reference'],
  },
  access: { create: nobody, read: operationsReaders, update: operationsTeam, delete: isOwner },
  hooks: statusHistoryHook,
  fields: [
    { name: 'reference', type: 'text', unique: true, index: true, admin: { readOnly: true } },
    {
      name: 'kind',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'General', value: 'general' },
        { label: 'Procedure', value: 'procedure' },
        { label: 'Programme', value: 'program' },
        { label: 'Corporate proposal', value: 'corporate' },
      ],
      admin: { readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'In progress', value: 'in_progress' },
        { label: 'Proposal sent', value: 'proposal_sent' },
        { label: 'Won', value: 'won' },
        { label: 'Closed', value: 'closed' },
        { label: 'Spam', value: 'spam' },
      ],
    },
    { name: 'assignee', type: 'relationship', relationTo: 'users' },
    { name: 'name', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'email', type: 'email', required: true, admin: { readOnly: true } },
    { name: 'phone', type: 'text', admin: { readOnly: true } },
    { name: 'company', type: 'text', admin: { readOnly: true } },
    { name: 'employeeCount', type: 'text', admin: { readOnly: true } },
    { name: 'servicesOfInterest', type: 'json', admin: { readOnly: true } },
    { name: 'message', type: 'textarea', admin: { readOnly: true } },
    { name: 'preferredContact', type: 'text', admin: { readOnly: true } },
    { name: 'procedure', type: 'relationship', relationTo: 'procedures', admin: { readOnly: true } },
    { name: 'program', type: 'relationship', relationTo: 'programs', admin: { readOnly: true } },
    { name: 'sourcePath', type: 'text', admin: { readOnly: true } },
    { name: 'locale', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'privacyAcknowledgedAt', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'notes',
      type: 'array',
      fields: [
        { name: 'note', type: 'textarea', required: true },
        { name: 'by', type: 'text', admin: { readOnly: true } },
        { name: 'at', type: 'date', admin: { readOnly: true } },
      ],
      hooks: {
        beforeChange: [
          ({ value, req }) =>
            Array.isArray(value)
              ? value.map((n) => ({
                  ...n,
                  by: n.by ?? (req.user as { email?: string } | null)?.email ?? 'system',
                  at: n.at ?? new Date().toISOString(),
                }))
              : value,
        ],
      },
    },
  ],
}

export const NewsletterSubscribers: CollectionConfig = {
  slug: 'newsletter-subscribers',
  admin: { useAsTitle: 'email', group: 'Operations', defaultColumns: ['email', 'status', 'locale', 'confirmedAt'] },
  access: { create: nobody, read: operationsReaders, update: operationsTeam, delete: isOwner },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, index: true },
    { name: 'name', type: 'text' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: ['pending', 'confirmed', 'unsubscribed'],
      index: true,
    },
    { name: 'locale', type: 'text' },
    { name: 'consentText', type: 'textarea', admin: { readOnly: true } },
    { name: 'consentVersion', type: 'text', admin: { readOnly: true } },
    { name: 'consentAt', type: 'date', admin: { readOnly: true } },
    { name: 'confirmedAt', type: 'date', admin: { readOnly: true } },
    { name: 'unsubscribedAt', type: 'date', admin: { readOnly: true } },
    { name: 'confirmTokenHash', type: 'text', index: true, admin: { hidden: true }, access: { read: () => false } },
    { name: 'unsubscribeTokenHash', type: 'text', index: true, admin: { hidden: true }, access: { read: () => false } },
  ],
}

export const ConsentRecords: CollectionConfig = {
  slug: 'consent-records',
  admin: { useAsTitle: 'consentId', group: 'Privacy', defaultColumns: ['consentId', 'analytics', 'marketing', 'version', 'createdAt'] },
  access: { create: nobody, read: operationsReaders, update: nobody, delete: isOwner },
  fields: [
    { name: 'consentId', type: 'text', required: true, index: true, admin: { description: 'Random browser identifier. Not linked to a person.' } },
    { name: 'necessary', type: 'checkbox', defaultValue: true },
    { name: 'analytics', type: 'checkbox', defaultValue: false },
    { name: 'marketing', type: 'checkbox', defaultValue: false },
    { name: 'externalMedia', type: 'checkbox', defaultValue: false },
    { name: 'action', type: 'select', options: ['accept_all', 'reject_non_essential', 'custom', 'withdraw'], required: true },
    { name: 'version', type: 'text', required: true },
    { name: 'locale', type: 'text' },
  ],
}

export const NotificationAttempts: CollectionConfig = {
  slug: 'notifications',
  labels: { singular: 'Email notification', plural: 'Email notifications' },
  admin: {
    useAsTitle: 'subject',
    group: 'Operations',
    defaultColumns: ['template', 'to', 'status', 'attempts', 'updatedAt'],
  },
  access: { create: nobody, read: operationsReaders, update: operationsTeam, delete: nobody },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, req }) => {
        if (req.user && data.resend && !originalDoc?.resend) data.status = 'queued'
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        if (req.user && doc.resend && !previousDoc?.resend) {
          await req.payload.jobs.queue({ task: 'sendEmail', input: { notificationId: String(doc.id) }, req })
          await audit(req.payload, {
            action: 'notification.resend',
            entity: 'notifications',
            entityId: doc.id,
            actor: { id: req.user.id, email: (req.user as { email?: string }).email },
          }, req)
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'template', type: 'text', required: true, index: true },
    { name: 'to', type: 'text', required: true },
    { name: 'subject', type: 'text', required: true },
    { name: 'locale', type: 'text' },
    { name: 'status', type: 'select', required: true, defaultValue: 'queued', options: ['queued', 'sent', 'failed', 'dead'], index: true },
    { name: 'attempts', type: 'number', defaultValue: 0 },
    { name: 'lastError', type: 'textarea', admin: { readOnly: true } },
    { name: 'providerMessageId', type: 'text', admin: { readOnly: true } },
    { name: 'sentAt', type: 'date', admin: { readOnly: true } },
    { name: 'order', type: 'relationship', relationTo: 'orders' },
    { name: 'enquiry', type: 'relationship', relationTo: 'enquiries' },
    { name: 'dedupeKey', type: 'text', unique: true, index: true, admin: { readOnly: true } },
    { name: 'attachInvoice', type: 'relationship', relationTo: 'invoices', admin: { readOnly: true } },
    { name: 'html', type: 'textarea', admin: { hidden: true } },
    { name: 'text', type: 'textarea', admin: { hidden: true } },
    { name: 'nextAttemptAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'resend',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Tick and save to queue this email again (safe: it does not change order or payment data).' },
    },
  ],
}

export const DataRequests: CollectionConfig = {
  slug: 'data-requests',
  labels: { singular: 'Data rights request', plural: 'Data rights requests' },
  admin: { useAsTitle: 'email', group: 'Privacy', defaultColumns: ['email', 'kind', 'status', 'dueBy', 'createdAt'] },
  access: { create: nobody, read: operationsReaders, update: operationsTeam, delete: nobody },
  hooks: statusHistoryHook,
  fields: [
    { name: 'reference', type: 'text', unique: true, admin: { readOnly: true } },
    { name: 'email', type: 'email', required: true, admin: { readOnly: true } },
    { name: 'name', type: 'text', admin: { readOnly: true } },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: ['access', 'correction', 'deletion', 'restriction', 'objection', 'portability', 'marketing_opt_out'],
      admin: { readOnly: true },
    },
    { name: 'details', type: 'textarea', admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'received',
      options: ['received', 'identity_check', 'in_progress', 'completed', 'refused'],
    },
    { name: 'dueBy', type: 'date', admin: { description: 'Statutory deadline — confirm with legal adviser.' } },
    { name: 'resolution', type: 'textarea' },
    { name: 'locale', type: 'text' },
  ],
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: { useAsTitle: 'from', group: 'SEO', defaultColumns: ['from', 'to', 'statusCode', 'active'] },
  access: { read: () => true, create: contentEditors, update: contentEditors, delete: contentEditors },
  hooks: { afterChange: [revalidateAfterChange] },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Old path on auraplus.ge, e.g. /services/massage' },
      validate: (v: unknown) => (typeof v === 'string' && v.startsWith('/') && !v.startsWith('//') ? true : 'Start with a single "/"'),
    },
    {
      name: 'to',
      type: 'text',
      admin: { description: 'New path, e.g. /ka/procedures/classic-massage. Leave empty for 410 Gone.' },
      validate: (v: unknown) => (!v || (typeof v === 'string' && v.startsWith('/') && !v.startsWith('//')) ? true : 'Use a site path starting with "/"'),
    },
    { name: 'statusCode', type: 'select', required: true, defaultValue: '301', options: ['301', '302', '410'] },
    { name: 'active', type: 'checkbox', defaultValue: true },
    { name: 'note', type: 'text' },
  ],
}

export const AuditEvents: CollectionConfig = {
  slug: 'audit-events',
  labels: { singular: 'Audit event', plural: 'Audit log' },
  admin: { useAsTitle: 'action', group: 'Administration', defaultColumns: ['action', 'entity', 'entityId', 'actorEmail', 'createdAt'] },
  // Append-only: written by the server only; no one can edit or delete.
  access: { create: nobody, read: ({ req }) => Boolean(req.user && (req.user as { roles?: string[] }).roles?.some((r) => r === 'owner' || r === 'analyst')), update: nobody, delete: nobody },
  fields: [
    { name: 'action', type: 'text', required: true, index: true },
    { name: 'entity', type: 'text', required: true, index: true },
    { name: 'entityId', type: 'text', required: true, index: true },
    { name: 'actorType', type: 'select', options: ['staff', 'system', 'provider', 'customer'], required: true },
    { name: 'actorId', type: 'text' },
    { name: 'actorEmail', type: 'text' },
    { name: 'reason', type: 'textarea' },
    { name: 'evidence', type: 'text' },
    { name: 'before', type: 'json' },
    { name: 'after', type: 'json' },
  ],
}

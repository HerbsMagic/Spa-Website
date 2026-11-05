import { APIError, type CollectionConfig } from 'payload'
import { contentEditors, hasRole, nobody, operationsReaders, operationsTeam } from '@/access/roles'
import { sortOrderField } from '@/fields/common'
import { revalidateAfterChange } from '@/hooks/revalidate'
import { audit } from '@/lib/audit'
import { siteUrl } from '@/lib/env'
import { queueEmail } from '@/server/email/outbox'
import { orderConfirmedCustomerEmail } from '@/server/email/templates'
import {
  canTransitionFulfilment,
  canTransitionPayment,
  FULFILMENT_LABEL,
  FULFILMENT_STATUSES,
  PAYMENT_LABEL,
  PAYMENT_STATUSES,
  type FulfilmentStatus,
  type PaymentStatus,
} from '@/lib/order-state'

export const GiftDenominations: CollectionConfig = {
  slug: 'gift-denominations',
  labels: { singular: 'Gift card value', plural: 'Gift card values' },
  admin: { useAsTitle: 'label', group: 'Gift cards', defaultColumns: ['label', 'amountMinor', 'active', 'sortOrder'] },
  access: { read: () => true, create: contentEditors, update: contentEditors, delete: contentEditors },
  hooks: { afterChange: [revalidateAfterChange] },
  fields: [
    {
      name: 'amountMinor',
      label: 'Value (tetri, e.g. 10000 = ₾100)',
      type: 'number',
      required: true,
      unique: true,
      min: 100,
      validate: (v: unknown) => (Number.isSafeInteger(v) && (v as number) >= 100 ? true : 'Whole tetri, at least 100.'),
    },
    { name: 'label', type: 'text', required: true, localized: true },
    { name: 'currency', type: 'select', options: ['GEL'], defaultValue: 'GEL', required: true },
    { name: 'active', type: 'checkbox', defaultValue: true },
    sortOrderField,
  ],
}

const paymentOptions = PAYMENT_STATUSES.map((value) => ({ value, label: PAYMENT_LABEL[value] }))
const fulfilmentOptions = FULFILMENT_STATUSES.map((value) => ({ value, label: FULFILMENT_LABEL[value] }))

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Gift card order', plural: 'Gift card orders' },
  admin: {
    useAsTitle: 'reference',
    group: 'Operations',
    defaultColumns: ['reference', 'purchaserName', 'totalMinor', 'paymentStatus', 'fulfilmentStatus', 'createdAt'],
    listSearchableFields: ['reference', 'invoiceNumber', 'purchaserName', 'purchaserEmail'],
  },
  access: {
    // Orders are only created by the checkout server action (overrideAccess).
    create: nobody,
    read: operationsReaders,
    update: operationsTeam,
    delete: nobody,
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req, operation }) => {
        if (operation !== 'update' || !originalDoc || !req.user) return data
        const user = req.user as never
        const fromP = originalDoc.paymentStatus as PaymentStatus
        const toP = (data.paymentStatus ?? fromP) as PaymentStatus
        const fromF = originalDoc.fulfilmentStatus as FulfilmentStatus
        const toF = (data.fulfilmentStatus ?? fromF) as FulfilmentStatus

        // Commercial fields are immutable after submission (order snapshot).
        for (const f of ['valueMinor', 'surchargeMinor', 'totalMinor', 'currency', 'reference', 'purchaserEmail']) {
          if (f in data && data[f] !== originalDoc[f]) throw new APIError(`${f} cannot be changed after submission.`, 400)
        }

        if (toP !== fromP) {
          if (!hasRole(user, 'owner')) throw new APIError('Only an owner can override payment status.', 403)
          if (!canTransitionPayment(fromP, toP)) {
            throw new APIError(`Payment cannot move from ${PAYMENT_LABEL[fromP]} to ${PAYMENT_LABEL[toP]}.`, 400)
          }
          const reason = String(data.overrideReason ?? '').trim()
          if (reason.length < 10 || reason === String(originalDoc.overrideReason ?? '').trim()) {
            throw new APIError('Give a new reason (10+ characters) for this manual payment change.', 400)
          }
          if (toP === 'paid' && !String(data.overrideEvidence ?? '').trim()) {
            throw new APIError('Reference the payment evidence (e.g. bank statement line) when marking Paid manually.', 400)
          }
          data.paymentConfirmedBy = 'manual'
          if (toP === 'paid') data.paidAt = new Date().toISOString()
        }
        if (toF !== fromF) {
          const check = canTransitionFulfilment(fromF, toF, toP)
          if (!check.ok) throw new APIError(check.reason, 400)
          if (toF === 'awaiting_preparation') {
            // Manual business confirmation step (owner decision).
            data.confirmedAt = new Date().toISOString()
            data.confirmedBy = (req.user as { email?: string }).email ?? String(req.user.id)
          }
          if (toF === 'completed') data.completedAt = new Date().toISOString()
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        if (operation !== 'update' || !req.user) return doc
        const changes: Record<string, [unknown, unknown]> = {}
        for (const f of ['paymentStatus', 'fulfilmentStatus', 'staffNotes']) {
          if (previousDoc?.[f] !== doc[f]) changes[f] = [previousDoc?.[f], doc[f]]
        }
        if (previousDoc?.fulfilmentStatus === 'new' && doc.fulfilmentStatus === 'awaiting_preparation') {
          const mail = orderConfirmedCustomerEmail({
            reference: doc.reference,
            purchaserName: doc.purchaserName,
            locale: (doc.locale as 'ka') || 'ka',
            orderUrl: `${siteUrl()}/${doc.locale || 'ka'}/gift-cards`,
            isTest: Boolean(doc.isTest),
          })
          await queueEmail(req.payload, { template: 'order-confirmed', to: doc.purchaserEmail, ...mail, locale: doc.locale ?? 'ka', orderId: doc.id, dedupeKey: `confirmed:${doc.id}` }, req)
          await audit(req.payload, { action: 'order.confirmed', entity: 'orders', entityId: doc.id, actor: { id: req.user.id, email: (req.user as { email?: string }).email } }, req)
        }
        if (Object.keys(changes).length) {
          await audit(
            req.payload,
            {
              action: changes.paymentStatus ? 'order.payment_override' : 'order.update',
              entity: 'orders',
              entityId: doc.id,
              before: Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, v[0]])),
              after: Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, v[1]])),
              reason: changes.paymentStatus ? doc.overrideReason : null,
              evidence: changes.paymentStatus ? doc.overrideEvidence : null,
              actor: { id: req.user.id, email: (req.user as { email?: string }).email },
            },
            req,
          )
        }
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'reference', type: 'text', required: true, unique: true, index: true, admin: { readOnly: true } },
        { name: 'invoiceNumber', type: 'text', index: true, admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'paymentStatus', type: 'select', required: true, defaultValue: 'pending_payment', options: paymentOptions, index: true },
        {
          name: 'fulfilmentStatus',
          type: 'select',
          required: true,
          defaultValue: 'new',
          options: fulfilmentOptions,
          index: true,
          admin: { description: 'To confirm a paid order, change this to "Awaiting Gift Card Preparation" and save. The customer is then emailed the confirmation.' },
        },
      ],
    },
    {
      name: 'overrideReason',
      label: 'Reason for manual payment change',
      type: 'textarea',
      admin: { description: 'Required when an owner changes payment status by hand. Recorded in the audit log.' },
    },
    { name: 'overrideEvidence', label: 'Evidence reference', type: 'text' },
    {
      type: 'collapsible',
      label: 'Purchaser & recipient',
      fields: [
        { name: 'purpose', type: 'select', required: true, options: ['self', 'gift'], admin: { readOnly: true } },
        { name: 'purchaserName', type: 'text', required: true, admin: { readOnly: true } },
        { name: 'purchaserEmail', type: 'email', required: true, index: true, admin: { readOnly: true } },
        { name: 'recipientName', type: 'text', admin: { readOnly: true } },
        { name: 'recipientEmail', type: 'email', admin: { readOnly: true } },
        { name: 'personalMessage', type: 'textarea', admin: { readOnly: true } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Amounts (snapshot at submission)',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'valueMinor', type: 'number', required: true, admin: { readOnly: true } },
            { name: 'surchargeMinor', type: 'number', required: true, defaultValue: 0, admin: { readOnly: true } },
            { name: 'totalMinor', type: 'number', required: true, admin: { readOnly: true } },
            { name: 'currency', type: 'text', required: true, defaultValue: 'GEL', admin: { readOnly: true } },
          ],
        },
        { name: 'surchargeBasisPoints', type: 'number', admin: { readOnly: true } },
        { name: 'paymentMethod', type: 'text', admin: { readOnly: true } },
        { name: 'settingsSnapshot', type: 'json', admin: { readOnly: true } },
      ],
    },
    { name: 'staffNotes', type: 'textarea' },
    // System fields
    { name: 'locale', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'paymentConfirmedBy', type: 'select', options: ['provider', 'manual'], admin: { readOnly: true, position: 'sidebar' } },
    { name: 'paidAt', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'confirmedAt', label: 'Confirmed by staff at', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'confirmedBy', label: 'Confirmed by', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'completedAt', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'termsVersion', type: 'text', admin: { readOnly: true, position: 'sidebar' } },
    { name: 'privacyAcknowledgedAt', type: 'date', admin: { readOnly: true, position: 'sidebar' } },
    {
      name: 'idempotencyKey',
      type: 'text',
      unique: true,
      index: true,
      admin: { hidden: true },
      access: { read: () => false },
    },
    {
      name: 'accessTokenHash',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false, update: () => false },
    },
    { name: 'accessTokenExpiresAt', type: 'date', admin: { hidden: true } },
    { name: 'isTest', type: 'checkbox', defaultValue: false, admin: { readOnly: true, position: 'sidebar', description: 'Created with the development sandbox.' } },
  ],
  timestamps: true,
}

export const Invoices: CollectionConfig = {
  slug: 'invoices',
  admin: {
    useAsTitle: 'number',
    group: 'Operations',
    defaultColumns: ['number', 'order', 'totalMinor', 'issuedAt', 'status'],
  },
  access: { create: nobody, read: operationsReaders, update: nobody, delete: nobody },
  fields: [
    { name: 'number', type: 'text', required: true, unique: true, index: true },
    { name: 'order', type: 'relationship', relationTo: 'orders', required: true, unique: true, index: true },
    { name: 'issuedAt', type: 'date', required: true },
    { name: 'totalMinor', type: 'number', required: true },
    { name: 'status', type: 'select', options: ['issued', 'void'], defaultValue: 'issued', required: true },
    { name: 'snapshot', type: 'json', required: true },
    { name: 'filePath', type: 'text', admin: { hidden: true }, access: { read: () => false } },
    { name: 'sha256', type: 'text', admin: { readOnly: true } },
    { name: 'isDraftFormat', type: 'checkbox', admin: { readOnly: true, description: 'Invoice format not yet approved by the accountant (OD-09).' } },
  ],
}

export const PaymentAttempts: CollectionConfig = {
  slug: 'payment-attempts',
  admin: { useAsTitle: 'providerOrderId', group: 'Operations', defaultColumns: ['order', 'provider', 'status', 'amountMinor', 'createdAt'] },
  access: { create: nobody, read: operationsReaders, update: nobody, delete: nobody },
  fields: [
    { name: 'order', type: 'relationship', relationTo: 'orders', required: true, index: true },
    { name: 'provider', type: 'text', required: true },
    { name: 'providerOrderId', type: 'text', unique: true, index: true },
    { name: 'status', type: 'select', required: true, defaultValue: 'created', options: ['created', 'processing', 'succeeded', 'failed', 'expired', 'refunded', 'partially_refunded'] },
    { name: 'amountMinor', type: 'number', required: true },
    { name: 'refundedMinor', type: 'number', defaultValue: 0 },
    { name: 'currency', type: 'text', required: true },
    { name: 'method', type: 'text' },
    { name: 'redirectUrl', type: 'text', admin: { hidden: true } },
    { name: 'lastCheckedAt', type: 'date' },
    { name: 'providerStatus', type: 'text' },
  ],
}

export const PaymentEvents: CollectionConfig = {
  slug: 'payment-events',
  admin: { useAsTitle: 'dedupeKey', group: 'Operations', defaultColumns: ['provider', 'kind', 'verified', 'processedAt', 'createdAt'] },
  access: { create: nobody, read: operationsReaders, update: nobody, delete: nobody },
  fields: [
    { name: 'provider', type: 'text', required: true },
    { name: 'kind', type: 'select', required: true, options: ['callback', 'status_check', 'reconciliation'] },
    { name: 'dedupeKey', type: 'text', required: true, unique: true, index: true },
    { name: 'providerOrderId', type: 'text', index: true },
    { name: 'order', type: 'relationship', relationTo: 'orders' },
    { name: 'signatureVerified', type: 'checkbox', defaultValue: false },
    { name: 'verified', label: 'Confirmed with provider API', type: 'checkbox', defaultValue: false },
    { name: 'providerStatus', type: 'text' },
    { name: 'outcome', type: 'text' },
    { name: 'payload', type: 'json' },
    { name: 'processedAt', type: 'date' },
  ],
}

export const Counters: CollectionConfig = {
  slug: 'counters',
  admin: { hidden: true },
  access: { create: nobody, read: ({ req }) => hasRole(req.user as never, 'owner'), update: nobody, delete: nobody },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true },
    { name: 'value', type: 'number', required: true, defaultValue: 0 },
  ],
}

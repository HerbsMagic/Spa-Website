import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

// Default roles (documented in docs/decisions.md). Least privilege:
// - owner:      everything, including users, payment settings and overrides
// - editor:     public content and SEO; no customer, order or enquiry data
// - operations: orders, invoices, enquiries, subscribers; no content publishing or settings
// - analyst:    read-only on operational records, no exports of personal data
export const ROLES = ['owner', 'editor', 'operations', 'analyst'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = { roles?: Role[] | null } | null | undefined

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  Boolean(user?.roles?.some((r) => roles.includes(r)))

const reqUser = (req: PayloadRequest) => req.user as MaybeUser

export const isOwner: Access = ({ req }) => hasRole(reqUser(req), 'owner')
export const isStaff: Access = ({ req }) => Boolean(req.user)
export const nobody: Access = () => false

export const contentEditors: Access = ({ req }) => hasRole(reqUser(req), 'owner', 'editor')
export const operationsTeam: Access = ({ req }) => hasRole(reqUser(req), 'owner', 'operations')
export const operationsReaders: Access = ({ req }) =>
  hasRole(reqUser(req), 'owner', 'operations', 'analyst')

/**
 * Public reads of content collections: staff see everything (incl. drafts);
 * anonymous visitors only see published documents.
 */
export const publishedOrStaff: Access = ({ req }) => {
  if (req.user) return true
  const where: Where = { _status: { equals: 'published' } }
  return where
}

/** Public read for non-versioned content guarded by a "published" checkbox. */
export const flaggedPublishedOrStaff =
  (field = 'published'): Access =>
  ({ req }) => {
    if (req.user) return true
    return { [field]: { equals: true } } as Where
  }

export const ownerField: FieldAccess = ({ req }) => hasRole(reqUser(req), 'owner')
export const operationsField: FieldAccess = ({ req }) => hasRole(reqUser(req), 'owner', 'operations')

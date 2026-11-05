import type { CollectionConfig } from 'payload'
import { hasRole, isOwner, ROLES } from '@/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Administration',
    defaultColumns: ['email', 'name', 'roles', 'updatedAt'],
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 hour staff sessions
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  access: {
    // Only owners manage staff accounts; staff can read and edit their own profile.
    create: isOwner,
    delete: isOwner,
    read: ({ req }) => (hasRole(req.user as never, 'owner') ? true : req.user ? { id: { equals: req.user.id } } : false),
    update: ({ req }) => (hasRole(req.user as never, 'owner') ? true : req.user ? { id: { equals: req.user.id } } : false),
    admin: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      options: [
        { label: 'Owner / administrator', value: 'owner' },
        { label: 'Content editor', value: 'editor' },
        { label: 'Operations / order manager', value: 'operations' },
        { label: 'Read-only analyst', value: 'analyst' },
      ],
      access: {
        // Nobody can grant themselves roles; only owners change roles.
        update: ({ req }) => hasRole(req.user as never, 'owner'),
        create: ({ req }) => hasRole(req.user as never, 'owner'),
      },
      validate: (value: unknown) =>
        Array.isArray(value) && value.length > 0 && value.every((v) => (ROLES as readonly string[]).includes(v))
          ? true
          : 'Choose at least one role.',
    },
  ],
}

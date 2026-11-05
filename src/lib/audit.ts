import type { Payload, PayloadRequest } from 'payload'

export type AuditInput = {
  action: string
  entity: string
  entityId: string | number
  before?: unknown
  after?: unknown
  reason?: string | null
  evidence?: string | null
  actor?: { id: string | number; email?: string | null } | null
  actorType?: 'staff' | 'system' | 'provider' | 'customer'
}

/** Append-only audit record. The collection forbids update/delete for everyone. */
export async function audit(payload: Payload, input: AuditInput, req?: Partial<PayloadRequest>) {
  await payload.create({
    collection: 'audit-events',
    overrideAccess: true,
    req,
    data: {
      action: input.action,
      entity: input.entity,
      entityId: String(input.entityId),
      before: (input.before ?? null) as never,
      after: (input.after ?? null) as never,
      reason: input.reason ?? null,
      evidence: input.evidence ?? null,
      actorType: input.actorType ?? (input.actor ? 'staff' : 'system'),
      actorId: input.actor ? String(input.actor.id) : null,
      actorEmail: input.actor?.email ?? null,
    },
  })
}
